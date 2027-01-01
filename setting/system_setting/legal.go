package system_setting

import (
	"strings"

	"github.com/QuantumNous/new-api/setting/config"
)

type LegalSettings struct {
	UserAgreement string `json:"user_agreement"`
	PrivacyPolicy string `json:"privacy_policy"`
	AcceptableUse string `json:"acceptable_use"`
	TermsVersion  string `json:"terms_version"`

	UserAgreementEn   string `json:"user_agreement_en"`
	UserAgreementZh   string `json:"user_agreement_zh"`
	UserAgreementZhTW string `json:"user_agreement_zh_tw"`
	UserAgreementJa   string `json:"user_agreement_ja"`
	UserAgreementRu   string `json:"user_agreement_ru"`
	UserAgreementFr   string `json:"user_agreement_fr"`
	UserAgreementVi   string `json:"user_agreement_vi"`

	PrivacyPolicyEn   string `json:"privacy_policy_en"`
	PrivacyPolicyZh   string `json:"privacy_policy_zh"`
	PrivacyPolicyZhTW string `json:"privacy_policy_zh_tw"`
	PrivacyPolicyJa   string `json:"privacy_policy_ja"`
	PrivacyPolicyRu   string `json:"privacy_policy_ru"`
	PrivacyPolicyFr   string `json:"privacy_policy_fr"`
	PrivacyPolicyVi   string `json:"privacy_policy_vi"`

	AcceptableUseEn   string `json:"acceptable_use_en"`
	AcceptableUseZh   string `json:"acceptable_use_zh"`
	AcceptableUseZhTW string `json:"acceptable_use_zh_tw"`
	AcceptableUseJa   string `json:"acceptable_use_ja"`
	AcceptableUseRu   string `json:"acceptable_use_ru"`
	AcceptableUseFr   string `json:"acceptable_use_fr"`
	AcceptableUseVi   string `json:"acceptable_use_vi"`
}

var defaultLegalSettings = LegalSettings{
	UserAgreement: "",
	PrivacyPolicy: "",
	AcceptableUse: "",
	TermsVersion:  "",
}

func init() {
	config.GlobalConfig.Register("legal", &defaultLegalSettings)
}

func GetLegalSettings() *LegalSettings {
	return &defaultLegalSettings
}

// legalLanguageSuffix maps a console language to the option suffix that holds
// its translation. Portuguese is the base language and has no suffix.
//
// The console sends the i18next codes (`zhCN`, `zhTW`), while browsers and API
// clients send BCP-47 tags (`zh-CN`, `zh-Hant`). Separators are dropped so both
// forms resolve to the same translation instead of silently falling back to the
// base document.
func legalLanguageSuffix(language string) string {
	normalized := strings.NewReplacer("-", "", "_", "").Replace(strings.ToLower(strings.TrimSpace(language)))
	switch normalized {
	case "en", "enus", "engb":
		return "En"
	case "ja":
		return "Ja"
	case "ru":
		return "Ru"
	case "fr":
		return "Fr"
	case "vi":
		return "Vi"
	}
	if !strings.HasPrefix(normalized, "zh") {
		return ""
	}
	// Traditional Chinese: Taiwan, Hong Kong, Macau and the `Hant` script tag.
	if strings.Contains(normalized, "hant") ||
		strings.Contains(normalized, "tw") ||
		strings.Contains(normalized, "hk") ||
		strings.Contains(normalized, "mo") {
		return "ZhTW"
	}
	return "Zh"
}

// Document returns the legal document of the given kind ("agreement",
// "privacy" or "aup") in the requested language, falling back to the base
// language when the translation is empty.
func (s *LegalSettings) Document(kind string, language string) string {
	var base string
	var translations map[string]string
	switch kind {
	case "agreement":
		base = s.UserAgreement
		translations = map[string]string{
			"En": s.UserAgreementEn, "Zh": s.UserAgreementZh, "ZhTW": s.UserAgreementZhTW,
			"Ja": s.UserAgreementJa, "Ru": s.UserAgreementRu, "Fr": s.UserAgreementFr, "Vi": s.UserAgreementVi,
		}
	case "privacy":
		base = s.PrivacyPolicy
		translations = map[string]string{
			"En": s.PrivacyPolicyEn, "Zh": s.PrivacyPolicyZh, "ZhTW": s.PrivacyPolicyZhTW,
			"Ja": s.PrivacyPolicyJa, "Ru": s.PrivacyPolicyRu, "Fr": s.PrivacyPolicyFr, "Vi": s.PrivacyPolicyVi,
		}
	case "aup":
		base = s.AcceptableUse
		translations = map[string]string{
			"En": s.AcceptableUseEn, "Zh": s.AcceptableUseZh, "ZhTW": s.AcceptableUseZhTW,
			"Ja": s.AcceptableUseJa, "Ru": s.AcceptableUseRu, "Fr": s.AcceptableUseFr, "Vi": s.AcceptableUseVi,
		}
	default:
		return ""
	}
	if suffix := legalLanguageSuffix(language); suffix != "" {
		if translated := strings.TrimSpace(translations[suffix]); translated != "" {
			return translations[suffix]
		}
	}
	return base
}
