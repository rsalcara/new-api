package system_setting

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestLegalLanguageSuffix(t *testing.T) {
	cases := map[string]string{
		// English
		"en": "En", "en-US": "En", "en-GB": "En",
		// Simplified Chinese: BCP-47 tags and the i18next code used by the console.
		"zh": "Zh", "zh-CN": "Zh", "zh-Hans": "Zh", "zhCN": "Zh",
		// Traditional Chinese
		"zh-TW": "ZhTW", "zh-HK": "ZhTW", "zh-Hant": "ZhTW", "zh-MO": "ZhTW", "zhTW": "ZhTW",
		"ja": "Ja", "ru": "Ru", "fr": "Fr", "vi": "Vi",
		// Portuguese is the base language, unknown languages fall back to it.
		"pt-BR": "", "ptBR": "", "": "", "de": "",
	}
	for language, expected := range cases {
		assert.Equal(t, expected, legalLanguageSuffix(language), "language=%q", language)
	}
}

func TestLegalDocumentLanguage(t *testing.T) {
	settings := &LegalSettings{PrivacyPolicy: "base", PrivacyPolicyZhTW: "   "}

	// Empty translation falls back to the base document.
	assert.Equal(t, "base", settings.Document("privacy", "zhTW"))

	settings.PrivacyPolicyZhTW = "tradicional"
	assert.Equal(t, "tradicional", settings.Document("privacy", "zh-TW"))
	assert.Equal(t, "tradicional", settings.Document("privacy", "zhTW"))
	assert.Equal(t, "base", settings.Document("privacy", "ptBR"))
	assert.Equal(t, "", settings.Document("unknown", "en"))
}
