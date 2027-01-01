package controller

import (
	"encoding/json"
	"net/http"
	"sort"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/service"
	"github.com/QuantumNous/new-api/setting"
	"github.com/QuantumNous/new-api/setting/ratio_setting"

	"github.com/gin-gonic/gin"
)

func GetGroups(c *gin.Context) {
	groupNames := make([]string, 0)
	for groupName := range ratio_setting.GetGroupRatioCopy() {
		groupNames = append(groupNames, groupName)
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    groupNames,
	})
}

type groupSummaryItem struct {
	Name         string   `json:"name"`
	Label        string   `json:"label,omitempty"`
	Ratio        *float64 `json:"ratio,omitempty"`
	TopupRatio   *float64 `json:"topup_ratio,omitempty"`
	Users        int64    `json:"users"`
	Channels     int64    `json:"channels"`
	Models       int64    `json:"models"`
	Tokens       int64    `json:"tokens"`
	AutoOrder    int      `json:"auto_order,omitempty"`
	Selectable   bool     `json:"selectable"`
	Configured   bool     `json:"configured"`
}

// GetGroupSummary returns every known group with its billing configuration and
// current assignment counts across users, channels, models and tokens.
func GetGroupSummary(c *gin.Context) {
	counts, err := model.GetGroupUsageCounts()
	if err != nil {
		common.ApiError(c, err)
		return
	}

	ratios := ratio_setting.GetGroupRatioCopy()
	labels := setting.GetUserUsableGroupsCopy()
	topupRatios := make(map[string]float64)
	if err := json.Unmarshal([]byte(common.TopupGroupRatio2JSONString()), &topupRatios); err != nil {
		common.ApiError(c, err)
		return
	}
	groupGroupRatio := make(map[string]map[string]float64)
	if err := json.Unmarshal([]byte(ratio_setting.GroupGroupRatio2JSONString()), &groupGroupRatio); err != nil {
		common.ApiError(c, err)
		return
	}
	specialGroups := ratio_setting.GetGroupRatioSetting().GroupSpecialUsableGroup.ReadAll()
	autoGroups := setting.GetAutoGroups()

	nameSet := make(map[string]struct{})
	addMapKeys := func(keys map[string]float64) {
		for name := range keys {
			nameSet[name] = struct{}{}
		}
	}
	addMapKeys(ratios)
	addMapKeys(topupRatios)
	for name := range labels {
		nameSet[name] = struct{}{}
	}
	for name := range groupGroupRatio {
		nameSet[name] = struct{}{}
	}
	for name := range specialGroups {
		nameSet[name] = struct{}{}
	}
	for _, name := range autoGroups {
		nameSet[name] = struct{}{}
	}
	for name := range counts.Users {
		nameSet[name] = struct{}{}
	}
	for name := range counts.Channels {
		nameSet[name] = struct{}{}
	}
	for name := range counts.Models {
		nameSet[name] = struct{}{}
	}
	for name := range counts.Tokens {
		nameSet[name] = struct{}{}
	}

	names := make([]string, 0, len(nameSet))
	for name := range nameSet {
		if name != "" {
			names = append(names, name)
		}
	}
	sort.Strings(names)

	autoOrder := make(map[string]int, len(autoGroups))
	for index, name := range autoGroups {
		if _, exists := autoOrder[name]; !exists {
			autoOrder[name] = index + 1
		}
	}

	groups := make([]groupSummaryItem, 0, len(names))
	for _, name := range names {
		item := groupSummaryItem{
			Name:       name,
			Label:      labels[name],
			Users:      counts.Users[name],
			Channels:   counts.Channels[name],
			Models:     counts.Models[name],
			Tokens:     counts.Tokens[name],
			AutoOrder:  autoOrder[name],
			Selectable: labels[name] != "",
		}
		if ratio, ok := ratios[name]; ok {
			item.Ratio = &ratio
			item.Configured = true
		}
		if ratio, ok := topupRatios[name]; ok {
			item.TopupRatio = &ratio
		}
		groups = append(groups, item)
	}

	common.ApiSuccess(c, gin.H{
		"groups":                groups,
		"auto_groups":           autoGroups,
		"max_token_auto_groups": setting.GetMaxTokenAutoGroups(),
		"default_use_auto_group": setting.DefaultUseAutoGroup,
	})
}

func GetUserGroups(c *gin.Context) {
	usableGroups := make(map[string]map[string]any)
	userGroup := ""
	// /api/user/groups is public, so anonymous requests have no user id and use the public groups
	if userId := c.GetInt("id"); userId > 0 {
		userGroup, _ = model.GetUserGroup(userId, false)
	}
	userUsableGroups := service.GetUserUsableGroups(userGroup)
	for groupName, _ := range ratio_setting.GetGroupRatioCopy() {
		// UserUsableGroups contains the groups that the user can use
		if desc, ok := userUsableGroups[groupName]; ok {
			usableGroups[groupName] = map[string]any{
				"ratio": service.GetUserGroupRatio(userGroup, groupName),
				"desc":  desc,
			}
		}
	}
	if _, ok := userUsableGroups["auto"]; ok {
		usableGroups["auto"] = map[string]any{
			"ratio": "auto",
			"desc":  setting.GetUsableGroupDescription("auto"),
		}
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    usableGroups,
	})
}
