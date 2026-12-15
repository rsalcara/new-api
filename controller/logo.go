package controller

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"github.com/QuantumNous/new-api/common"
	"github.com/gin-gonic/gin"
)

const (
	maxLogoUploadBytes = 2 << 20 // 2 MiB
	logoURLPrefix      = "/api/logo/"
)

var (
	// Arquivos enviados pelo painel sempre têm este formato: hash de conteúdo
	// + extensão. O regex também é a barreira contra nomes inesperados.
	logoFilenamePattern = regexp.MustCompile(`^logo-[a-f0-9]{16}\.(png|jpg|webp|gif|ico)$`)

	logoContentTypes = map[string]string{
		"image/png":                ".png",
		"image/jpeg":               ".jpg",
		"image/webp":               ".webp",
		"image/gif":                ".gif",
		"image/x-icon":             ".ico",
		"image/vnd.microsoft.icon": ".ico",
	}

	logoExtContentTypes = map[string]string{
		".png":  "image/png",
		".jpg":  "image/jpeg",
		".webp": "image/webp",
		".gif":  "image/gif",
		".ico":  "image/x-icon",
	}
)

// logoUploadDir é onde os logos enviados pelo painel são gravados. O padrão
// ./uploads/logo fica dentro do volume /data em produção (WORKDIR /data);
// pode ser sobrescrito por LOGO_UPLOAD_DIR.
func logoUploadDir() string {
	if dir := strings.TrimSpace(os.Getenv("LOGO_UPLOAD_DIR")); dir != "" {
		return dir
	}
	return filepath.Join(".", "uploads", "logo")
}

// UploadLogo recebe o upload da logomarca pelo painel (admin).
// multipart/form-data, campo "file".
func UploadLogo(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxLogoUploadBytes+1<<20)

	fileHeader, err := c.FormFile("file")
	if err != nil {
		if common.IsRequestBodyTooLargeError(err) {
			common.ApiErrorT(c, "Logo image must be at most 2MB")
			return
		}
		common.ApiErrorT(c, "No logo file was uploaded")
		return
	}
	if fileHeader.Size <= 0 {
		common.ApiErrorT(c, "The uploaded file is empty")
		return
	}
	if fileHeader.Size > maxLogoUploadBytes {
		common.ApiErrorT(c, "Logo image must be at most 2MB")
		return
	}

	file, err := fileHeader.Open()
	if err != nil {
		common.ApiErrorT(c, "Could not read the uploaded file")
		return
	}
	defer file.Close()

	data, err := io.ReadAll(io.LimitReader(file, maxLogoUploadBytes+1))
	if err != nil {
		common.ApiErrorT(c, "Could not read the uploaded file")
		return
	}
	if len(data) == 0 {
		common.ApiErrorT(c, "The uploaded file is empty")
		return
	}
	if len(data) > maxLogoUploadBytes {
		common.ApiErrorT(c, "Logo image must be at most 2MB")
		return
	}

	contentType := http.DetectContentType(data)
	ext, ok := logoContentTypes[contentType]
	if !ok {
		common.ApiErrorT(c, "Unsupported image format. Use PNG, JPEG, WEBP, GIF or ICO.")
		return
	}

	sum := sha256.Sum256(data)
	filename := "logo-" + hex.EncodeToString(sum[:8]) + ext

	dir := logoUploadDir()
	if err := os.MkdirAll(dir, 0o755); err != nil {
		common.ApiErrorT(c, "Could not store the uploaded logo")
		return
	}
	root, err := os.OpenRoot(dir)
	if err != nil {
		common.ApiErrorT(c, "Could not store the uploaded logo")
		return
	}
	defer root.Close()
	if err := writeLogoAtomically(root, filename, data); err != nil {
		common.ApiErrorT(c, "Could not store the uploaded logo")
		return
	}

	common.ApiSuccess(c, gin.H{"url": logoURLPrefix + filename})
}

// writeLogoAtomically writes the upload to a unique temporary file in the same
// root and renames it into place, so readers never observe a partial file under
// the content-addressed final name.
func writeLogoAtomically(root *os.Root, filename string, data []byte) error {
	var nonce [8]byte
	if _, err := rand.Read(nonce[:]); err != nil {
		return err
	}
	tmpName := filename + ".tmp-" + hex.EncodeToString(nonce[:])
	f, err := root.OpenFile(tmpName, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o644)
	if err != nil {
		return err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(tmpName)
		}
	}()
	if _, err := f.Write(data); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Sync(); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Close(); err != nil {
		return err
	}
	if err := root.Rename(tmpName, filename); err != nil {
		return err
	}
	cleanup = false
	return nil
}

// GetUploadedLogo serve uma logomarca enviada anteriormente (público, sem auth).
func GetUploadedLogo(c *gin.Context) {
	filename := c.Param("filename")
	if !logoFilenamePattern.MatchString(filename) {
		c.Status(http.StatusNotFound)
		return
	}

	// os.OpenRoot confina o acesso ao diretório de uploads: qualquer tentativa
	// de traversal é rejeitada pelo próprio runtime.
	root, err := os.OpenRoot(logoUploadDir())
	if err != nil {
		c.Status(http.StatusNotFound)
		return
	}
	defer root.Close()

	f, err := root.Open(filename)
	if err != nil {
		c.Status(http.StatusNotFound)
		return
	}
	defer f.Close()

	data, err := io.ReadAll(io.LimitReader(f, maxLogoUploadBytes+1))
	if err != nil {
		c.Status(http.StatusNotFound)
		return
	}

	contentType := logoExtContentTypes[filepath.Ext(filename)]
	if contentType == "" {
		contentType = "application/octet-stream"
	}
	c.Header("Cache-Control", "public, max-age=31536000, immutable")
	c.Header("X-Content-Type-Options", "nosniff")
	c.Data(http.StatusOK, contentType, data)
}
