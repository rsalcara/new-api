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
