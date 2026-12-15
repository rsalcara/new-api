package common

import (
	"crypto/tls"
	"encoding/base64"
	"fmt"
	"net"
	"net/mail"
	"net/smtp"
	"strings"
	"time"
)

// A delivery must use the same server, TLS policy and credentials throughout,
// even if the administrator edits the mail settings during the handshake.
type smtpSettings struct {
	server             string
	port               int
	from               string
	username           string
	password           string
	implicitTLS        bool
	startTLS           bool
	insecureSkipVerify bool
	forceLogin         bool
}

func smtpSettingsSnapshot() smtpSettings {
	OptionMapRWMutex.RLock()
	defer OptionMapRWMutex.RUnlock()
	return smtpSettings{
		server:             SMTPServer,
		port:               SMTPPort,
		from:               SMTPFrom,
		username:           SMTPAccount,
		password:           SMTPToken,
		implicitTLS:        SMTPSSLEnabled || (SMTPPort == 465 && !SMTPStartTLSEnabled),
		startTLS:           SMTPStartTLSEnabled,
		insecureSkipVerify: SMTPInsecureSkipVerify,
		forceLogin:         SMTPForceAuthLogin,
	}
}

func parseSMTPFrom(value string) (displayName string, address string, err error) {
	value = strings.TrimSpace(value)
	if value == "" || strings.ContainsAny(value, "\r\n\x00") {
		return "", "", NewMessage("SMTP sender address is not configured or invalid")
	}
	parsed, err := mail.ParseAddress(value)
	if err != nil || parsed.Address == "" || strings.ContainsAny(parsed.Address, "\r\n\x00") {
		return "", "", NewMessage("SMTP sender address is not configured or invalid")
	}
	return strings.TrimSpace(parsed.Name), parsed.Address, nil
}

func formatSMTPFromHeader(name, address string) string {
	if name == "" {
		return address
	}
	if canUseUnquotedDisplayName(name) {
		return fmt.Sprintf("%s <%s>", name, address)
	}
	return (&mail.Address{Name: name, Address: address}).String()
}

func canUseUnquotedDisplayName(name string) bool {
	if name == "" {
		return false
	}
	for _, r := range name {
		if r < 32 || r > 126 || strings.ContainsRune(`()<>[]:;@\,."`, r) {
			return false
		}
	}
	return true
}

func generateMessageID(from string) (string, error) {
	if strings.ContainsAny(from, "\r\n\x00") {
		return "", fmt.Errorf("invalid SMTP account")
	}
	_, domain, ok := strings.Cut(from, "@")
	if !ok || domain == "" {
		return "", fmt.Errorf("invalid SMTP account")
	}
	return fmt.Sprintf("<%d.%s@%s>", time.Now().UnixNano(), GetRandomString(12), domain), nil
}

func (s smtpSettings) newClient(addr string) (*smtp.Client, error) {
	// Bound the whole exchange, including the greeting, TLS handshake and DATA.
	deadline := time.Now().Add(20 * time.Second)
	dialer := net.Dialer{Deadline: deadline}
	conn, err := dialer.Dial("tcp", addr)
	if err != nil {
		return nil, err
	}
	if err := conn.SetDeadline(deadline); err != nil {
		_ = conn.Close()
		return nil, err
	}
	config := &tls.Config{
		ServerName:         s.server,
		InsecureSkipVerify: s.insecureSkipVerify, // #nosec G402 -- admin-controlled SMTP compatibility option.
	}
	if s.implicitTLS {
		conn = tls.Client(conn, config)
	}
	client, err := smtp.NewClient(conn, s.server)
	if err != nil {
		_ = conn.Close()
		return nil, err
	}
	if s.startTLS && !s.implicitTLS {
		if supported, _ := client.Extension("STARTTLS"); !supported {
			_ = client.Close()
			return nil, fmt.Errorf("SMTP server does not support STARTTLS")
		}
		if err := client.StartTLS(config); err != nil {
			_ = client.Close()
			return nil, err
		}
	}
	return client, nil
}

func SendEmail(subject string, receiver string, content string) error {
	OptionMapRWMutex.RLock()
	provider := OptionMap["EmailProvider"]
	resendKey := OptionMap["ResendApiKey"]
	resendFrom := OptionMap["ResendFrom"]
	systemName := SystemName
	OptionMapRWMutex.RUnlock()
	// One selector controls delivery. Never fall back to a second provider:
	// a failed response does not prove that the first provider did not send.
	switch provider {
	case "resend":
		return sendResendEmail(resendKey, resendFrom, systemName, subject, receiver, content)
	case "", "smtp": // Preserve existing installations without a selector.
	default:
		return NewMessage("Email sending method must be SMTP or Resend")
	}
	settings := smtpSettingsSnapshot()
	if settings.from == "" { // for compatibility
		settings.from = settings.username
	}
	if settings.server == "" && settings.username == "" {
		return NewMessage("SMTP server is not configured")
	}
	fromName, fromAddress, err := parseSMTPFrom(settings.from)
	if err != nil {
		return err
	}
	settings.from = fromAddress
	if fromName == "" {
		fromName = systemName
	}
	id, err := generateMessageID(settings.from)
	if err != nil {
		return err
	}
	encodedSubject := fmt.Sprintf("=?UTF-8?B?%s?=", base64.StdEncoding.EncodeToString([]byte(subject)))
	fromHeader := formatSMTPFromHeader(fromName, settings.from)
	message := []byte(fmt.Sprintf("To: %s\r\n"+
		"From: %s\r\n"+
		"Subject: %s\r\n"+
		"Date: %s\r\n"+
		"Message-ID: %s\r\n"+ // 添加 Message-ID 头
		"Content-Type: text/html; charset=UTF-8\r\n\r\n%s\r\n",
		receiver, fromHeader, encodedSubject, time.Now().Format(time.RFC1123Z), id, content))
	addr := fmt.Sprintf("%s:%d", settings.server, settings.port)
	client, err := settings.newClient(addr)
	if err != nil {
		return err
	}
	defer client.Close()
	if settings.username != "" && settings.password != "" {
		if err = client.Auth(&smtpAutoAuth{smtpSettings: settings}); err != nil {
			return err
		}
	}
	if err = client.Mail(settings.from); err != nil {
		return err
	}
	for receiver := range strings.SplitSeq(receiver, ";") {
		if err = client.Rcpt(receiver); err != nil {
			return err
		}
	}
	w, err := client.Data()
	if err != nil {
		return err
	}
	_, err = w.Write(message)
	if err != nil {
		return err
	}
	err = w.Close()
	if err != nil {
		return err
	}
	err = client.Quit()
	if err != nil {
		SysError(LogText("failed to send email to %s: %v", receiver, err))
	}
	return err
}
