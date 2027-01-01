package model

import "strings"

// GroupUsageCounts summarizes how many entities currently reference each
// group name across the platform.
type GroupUsageCounts struct {
	Users    map[string]int64
	Channels map[string]int64
	Models   map[string]int64
	Tokens   map[string]int64
}

type groupCountRow struct {
	Name  string `gorm:"column:group_name"`
	Count int64  `gorm:"column:item_count"`
}

// GetGroupUsageCounts counts users, channels, enabled models and tokens per
// group for the admin groups overview.
func GetGroupUsageCounts() (*GroupUsageCounts, error) {
	result := &GroupUsageCounts{
		Users:    make(map[string]int64),
		Channels: make(map[string]int64),
		Models:   make(map[string]int64),
		Tokens:   make(map[string]int64),
	}

	var userRows []groupCountRow
	if err := DB.Model(&User{}).
		Select(commonGroupCol + " as group_name, count(*) as item_count").
		Group(commonGroupCol).
		Scan(&userRows).Error; err != nil {
		return nil, err
	}
	for _, row := range userRows {
		if row.Name != "" {
			result.Users[row.Name] = row.Count
		}
	}

	var channelGroups []string
	if err := DB.Model(&Channel{}).Pluck(commonGroupCol, &channelGroups).Error; err != nil {
		return nil, err
	}
	for _, raw := range channelGroups {
		for _, group := range strings.Split(raw, ",") {
			group = strings.TrimSpace(group)
			if group != "" {
				result.Channels[group]++
			}
		}
	}

	var modelRows []groupCountRow
	if err := DB.Model(&Ability{}).
		Select(commonGroupCol+" as group_name, count(distinct model) as item_count").
		Where("enabled = ?", true).
		Group(commonGroupCol).
		Scan(&modelRows).Error; err != nil {
		return nil, err
	}
	for _, row := range modelRows {
		if row.Name != "" {
			result.Models[row.Name] = row.Count
		}
	}

	var tokenRows []groupCountRow
	if err := DB.Model(&Token{}).
		Select(commonGroupCol+" as group_name, count(*) as item_count").
		Where(commonGroupCol + " <> ''").
		Group(commonGroupCol).
		Scan(&tokenRows).Error; err != nil {
		return nil, err
	}
	for _, row := range tokenRows {
		if row.Name != "" {
			result.Tokens[row.Name] = row.Count
		}
	}

	return result, nil
}
