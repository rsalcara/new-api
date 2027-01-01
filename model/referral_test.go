package model

import (
	"path/filepath"
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/setting/operation_setting"
	"github.com/glebarez/sqlite"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
	"gorm.io/gorm/schema"
)

func setupReferralTestDB(t *testing.T) {
	t.Helper()
	db, err := gorm.Open(
		sqlite.Open(filepath.Join(t.TempDir(), "referral.db")),
		&gorm.Config{NamingStrategy: schema.NamingStrategy{TablePrefix: "referral_test_"}},
	)
	require.NoError(t, err)

	previousDB, previousType := DB, common.MainDatabaseType()
	previousInvitee, previousInviter := common.QuotaForInvitee, common.QuotaForInviter
	payment := operation_setting.GetPaymentSetting()
	previousConfirmed := payment.ComplianceConfirmed
	previousVersion := payment.ComplianceTermsVersion

	DB = db
	common.SetMainDatabaseType(common.DatabaseTypeSQLite)
	initCol()
	require.NoError(t, db.AutoMigrate(&User{}, &TopUp{}, &Log{}))

	common.QuotaForInvitee = 500
	common.QuotaForInviter = 1000
	payment.ComplianceConfirmed = true
	payment.ComplianceTermsVersion = operation_setting.CurrentComplianceTermsVersion

	t.Cleanup(func() {
		DB = previousDB
		common.SetMainDatabaseType(previousType)
		initCol()
		common.QuotaForInvitee, common.QuotaForInviter = previousInvitee, previousInviter
		payment.ComplianceConfirmed = previousConfirmed
		payment.ComplianceTermsVersion = previousVersion
	})
}

func createReferralUser(t *testing.T, username string, inviterId int) User {
	t.Helper()
	user := User{
		Username:  username,
		AffCode:   username,
		InviterId: inviterId,
		Status:    common.UserStatusEnabled,
	}
	require.NoError(t, DB.Create(&user).Error)
	return user
}

func createSuccessfulTopUp(t *testing.T, userId int, tradeNo string) {
	t.Helper()
	require.NoError(t, DB.Create(&TopUp{
		UserId:       userId,
		TradeNo:      tradeNo,
		Money:        10,
		Status:       common.TopUpStatusSuccess,
		CreateTime:   common.GetTimestamp(),
		CompleteTime: common.GetTimestamp(),
	}).Error)
}

func TestReferralRewardIsReleasedOnFirstTopUp(t *testing.T) {
	setupReferralTestDB(t)

	inviter := createReferralUser(t, "inviter", 0)
	invited := createReferralUser(t, "invited", inviter.Id)
	createSuccessfulTopUp(t, invited.Id, "first-order")

	GrantReferralRewardOnFirstTopUp(invited.Id)

	var storedInvited User
	require.NoError(t, DB.Where("id = ?", invited.Id).First(&storedInvited).Error)
	assert.Equal(t, common.QuotaForInvitee, storedInvited.Quota)
	assert.True(t, storedInvited.AffRewarded)

	var storedInviter User
	require.NoError(t, DB.Where("id = ?", inviter.Id).First(&storedInviter).Error)
	assert.Equal(t, common.QuotaForInviter, storedInviter.AffQuota)
	assert.Equal(t, common.QuotaForInviter, storedInviter.AffHistoryQuota)
}

func TestReferralRewardIsGrantedOnlyOnce(t *testing.T) {
	setupReferralTestDB(t)

	inviter := createReferralUser(t, "inviter", 0)
	invited := createReferralUser(t, "invited", inviter.Id)

	createSuccessfulTopUp(t, invited.Id, "first-order")
	GrantReferralRewardOnFirstTopUp(invited.Id)

	createSuccessfulTopUp(t, invited.Id, "second-order")
	GrantReferralRewardOnFirstTopUp(invited.Id)

	var storedInvited User
	require.NoError(t, DB.Where("id = ?", invited.Id).First(&storedInvited).Error)
	assert.Equal(t, common.QuotaForInvitee, storedInvited.Quota)

	var storedInviter User
	require.NoError(t, DB.Where("id = ?", inviter.Id).First(&storedInviter).Error)
	assert.Equal(t, common.QuotaForInviter, storedInviter.AffQuota)
	assert.Equal(t, common.QuotaForInviter, storedInviter.AffHistoryQuota)
}

func TestReferralRewardSkipsSettledAccounts(t *testing.T) {
	setupReferralTestDB(t)

	inviter := createReferralUser(t, "inviter", 0)
	invited := createReferralUser(t, "invited", inviter.Id)
	require.NoError(t, DB.Model(&User{}).Where("id = ?", invited.Id).Update("aff_rewarded", true).Error)
	createSuccessfulTopUp(t, invited.Id, "order")

	GrantReferralRewardOnFirstTopUp(invited.Id)

	var storedInvited User
	require.NoError(t, DB.Where("id = ?", invited.Id).First(&storedInvited).Error)
	assert.Zero(t, storedInvited.Quota)

	var storedInviter User
	require.NoError(t, DB.Where("id = ?", inviter.Id).First(&storedInviter).Error)
	assert.Zero(t, storedInviter.AffQuota)
}

func TestReferralRewardIgnoresAccountsWithoutInviter(t *testing.T) {
	setupReferralTestDB(t)

	user := createReferralUser(t, "solo", 0)
	createSuccessfulTopUp(t, user.Id, "order")

	GrantReferralRewardOnFirstTopUp(user.Id)

	var stored User
	require.NoError(t, DB.Where("id = ?", user.Id).First(&stored).Error)
	assert.Zero(t, stored.Quota)
	assert.False(t, stored.AffRewarded)
}

func TestSignupOnlyCountsTheInvite(t *testing.T) {
	setupReferralTestDB(t)

	inviter := createReferralUser(t, "inviter", 0)
	require.NoError(t, recordInvite(inviter.Id))

	var storedInviter User
	require.NoError(t, DB.Where("id = ?", inviter.Id).First(&storedInviter).Error)
	assert.Equal(t, 1, storedInviter.AffCount)
	assert.Zero(t, storedInviter.AffQuota)
	assert.Zero(t, storedInviter.AffHistoryQuota)
}
