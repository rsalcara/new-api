package model

import (
	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/logger"
	"github.com/QuantumNous/new-api/setting/operation_setting"
)

// GrantReferralRewardOnFirstTopUp releases the invitation rewards when an
// invited account completes its first paid top-up. A signup alone never grants
// credit, so an invitation link cannot be farmed with throwaway accounts.
//
// The reward is settled at most once per invited account: the flag is claimed
// atomically, so concurrent payment callbacks can never pay it twice. Accounts
// that already paid before this rule existed are settled by the deploy
// migration and therefore never receive a retroactive reward.
func GrantReferralRewardOnFirstTopUp(userId int) {
	if userId == 0 {
		return
	}
	if common.QuotaForInvitee <= 0 && common.QuotaForInviter <= 0 {
		return
	}
	if !operation_setting.IsPaymentComplianceConfirmed() {
		return
	}

	var user User
	if err := DB.Select("id", "inviter_id", "aff_rewarded").Where("id = ?", userId).First(&user).Error; err != nil {
		return
	}
	if user.InviterId == 0 || user.AffRewarded {
		return
	}

	// Claim atomically: only the callback that flips the flag pays the reward.
	claim := DB.Model(&User{}).
		Where("id = ? AND aff_rewarded = ?", userId, false).
		Update("aff_rewarded", true)
	if claim.Error != nil {
		common.SysError(common.LogText("referral reward claim failed for user %d: %s", userId, claim.Error.Error()))
		return
	}
	if claim.RowsAffected == 0 {
		return
	}

	if common.QuotaForInvitee > 0 {
		if err := IncreaseUserQuota(userId, common.QuotaForInvitee, true); err != nil {
			common.SysError(common.LogText("referral invitee reward failed for user %d: %s", userId, err.Error()))
		} else {
			RecordLog(userId, LogTypeSystem, common.NewMessage("Invitation code bonus {{quota}}", map[string]any{"quota": logger.FormatQuota(common.QuotaForInvitee)}))
		}
	}

	if common.QuotaForInviter > 0 {
		if err := creditInviterReward(user.InviterId, common.QuotaForInviter); err != nil {
			common.SysError(common.LogText("referral inviter reward failed for inviter %d: %s", user.InviterId, err.Error()))
		} else {
			RecordLog(user.InviterId, LogTypeSystem, common.NewMessage("Bonus for inviting a user {{quota}}", map[string]any{"quota": logger.FormatQuota(common.QuotaForInviter)}))
		}
	}
}

// ReferralItem is one account that signed up through an invitation link.
// The username is masked: the referrer sees that someone joined, not who.
type ReferralItem struct {
	Id        int    `json:"id"`
	Username  string `json:"username"`
	CreatedAt int64  `json:"created_at"`
	Rewarded  bool   `json:"rewarded"`
}

func maskReferralUsername(name string) string {
	runes := []rune(name)
	switch {
	case len(runes) <= 2:
		return "***"
	case len(runes) <= 5:
		return string(runes[:1]) + "***"
	default:
		return string(runes[:2]) + "***" + string(runes[len(runes)-2:])
	}
}

// GetReferralsByInviter lists the accounts invited by inviterId, newest first.
func GetReferralsByInviter(inviterId int, limit int) ([]ReferralItem, error) {
	if inviterId == 0 {
		return []ReferralItem{}, nil
	}
	var users []User
	if err := DB.Select("id", "username", "created_at", "aff_rewarded").
		Where("inviter_id = ?", inviterId).
		Order("id desc").
		Limit(limit).
		Find(&users).Error; err != nil {
		return nil, err
	}
	items := make([]ReferralItem, 0, len(users))
	for _, user := range users {
		items = append(items, ReferralItem{
			Id:        user.Id,
			Username:  maskReferralUsername(user.Username),
			CreatedAt: user.CreatedAt,
			Rewarded:  user.AffRewarded,
		})
	}
	return items, nil
}

// ReferralPartner summarizes one referrer for the admin overview.
type ReferralPartner struct {
	Id          int    `json:"id"`
	Username    string `json:"username"`
	AffCode     string `json:"aff_code"`
	Signups     int    `json:"signups"`
	Conversions int    `json:"conversions"`
	AffQuota    int    `json:"aff_quota"`
	AffHistory  int    `json:"aff_history"`
}

// GetReferralPartners lists every account that already invited someone,
// with how many of those signups completed their first paid top-up.
func GetReferralPartners(limit int) ([]ReferralPartner, error) {
	var users []User
	if err := DB.Select("id", "username", "aff_code", "aff_count", "aff_quota", "aff_history").
		Where("aff_count > 0").
		Order("aff_count desc").
		Limit(limit).
		Find(&users).Error; err != nil {
		return nil, err
	}
	if len(users) == 0 {
		return []ReferralPartner{}, nil
	}

	ids := make([]int, 0, len(users))
	for _, user := range users {
		ids = append(ids, user.Id)
	}

	type conversionRow struct {
		InviterId int
		Total     int64
	}
	var conversions []conversionRow
	if err := DB.Model(&User{}).
		Select("inviter_id, count(*) as total").
		Where("inviter_id IN ? AND aff_rewarded = ?", ids, true).
		Group("inviter_id").
		Scan(&conversions).Error; err != nil {
		return nil, err
	}
	converted := make(map[int]int, len(conversions))
	for _, row := range conversions {
		converted[row.InviterId] = int(row.Total)
	}

	partners := make([]ReferralPartner, 0, len(users))
	for _, user := range users {
		partners = append(partners, ReferralPartner{
			Id:          user.Id,
			Username:    user.Username,
			AffCode:     user.AffCode,
			Signups:     user.AffCount,
			Conversions: converted[user.Id],
			AffQuota:    user.AffQuota,
			AffHistory:  user.AffHistoryQuota,
		})
	}
	return partners, nil
}
