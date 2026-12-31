package model

import (
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/setting/ratio_setting"
	"github.com/glebarez/sqlite"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
)

func useGroupRatioMirrorDB(t *testing.T) *gorm.DB {
	t.Helper()
	previousDB := DB
	previousType := common.MainDatabaseType()
	previousOptionMap := common.OptionMap
	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
	require.NoError(t, err)
	require.NoError(t, db.AutoMigrate(&Option{}))
	DB = db
	common.SetMainDatabaseType(common.DatabaseTypeSQLite)

	common.OptionMapRWMutex.Lock()
	if common.OptionMap == nil {
		common.OptionMap = make(map[string]string)
	}
	common.OptionMapRWMutex.Unlock()

	previousRatio := ratio_setting.GroupRatio2JSONString()
	t.Cleanup(func() {
		DB = previousDB
		common.SetMainDatabaseType(previousType)
		common.OptionMapRWMutex.Lock()
		common.OptionMap = previousOptionMap
		common.OptionMapRWMutex.Unlock()
		require.NoError(t, ratio_setting.UpdateGroupRatioByJSONString(previousRatio))
	})
	return db
}

func TestUpdateOptionMirrorsLegacyGroupRatioToConfigKey(t *testing.T) {
	db := useGroupRatioMirrorDB(t)
	require.NoError(t, db.Create(&Option{
		Key:   "group_ratio_setting.group_ratio",
		Value: `{"clientes":1,"admin":1}`,
	}).Error)

	require.NoError(t, UpdateOption("GroupRatio", `{"gratis":1,"clientes":1,"admin":1}`))

	assert.JSONEq(t,
		`{"gratis":1,"clientes":1,"admin":1}`,
		requireOptionValue(t, db, "group_ratio_setting.group_ratio"),
	)
	assert.Contains(t, ratio_setting.GetGroupRatioCopy(), "gratis")
}

func TestUpdateOptionMirrorsConfigKeyToLegacyGroupRatio(t *testing.T) {
	db := useGroupRatioMirrorDB(t)
	require.NoError(t, db.Create(&Option{
		Key:   "GroupRatio",
		Value: `{"clientes":1}`,
	}).Error)

	require.NoError(t, UpdateOption("group_ratio_setting.group_ratio", `{"gratis":1,"clientes":1}`))

	assert.JSONEq(t,
		`{"gratis":1,"clientes":1}`,
		requireOptionValue(t, db, "GroupRatio"),
	)
	assert.Contains(t, ratio_setting.GetGroupRatioCopy(), "gratis")
}

func TestUpdateOptionLeavesUnrelatedOptionsUntouched(t *testing.T) {
	db := useGroupRatioMirrorDB(t)

	require.NoError(t, UpdateOption("SystemName", "InfiniteHub"))

	assert.Equal(t, "InfiniteHub", requireOptionValue(t, db, "SystemName"))
	requireOptionMissing(t, db, "group_ratio_setting.group_ratio")
}
