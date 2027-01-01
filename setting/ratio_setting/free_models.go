package ratio_setting

import (
	"strings"

	"github.com/QuantumNous/new-api/types"
)

// freeModelsMap stores, per group, the models explicitly marked as free inside
// that group. A free pair bills with a zero group ratio, so the request does
// not consume any quota and the user's wallet is never touched.
//
// The map is group -> model names, e.g. {"Grátis": ["qwen4-35b-abliterated"]}.
var freeModelsMap = types.NewRWMap[string, []string]()

func FreeModels2JSONString() string {
	return freeModelsMap.MarshalJSONString()
}

func UpdateFreeModelsByJSONString(jsonStr string) error {
	return types.LoadFromJsonString(freeModelsMap, jsonStr)
}

// GetFreeModels returns a copy of the free-model configuration.
func GetFreeModels() map[string][]string {
	return freeModelsMap.ReadAll()
}

// IsModelFreeInGroup reports whether the model is marked free inside the group.
func IsModelFreeInGroup(group string, model string) bool {
	group = strings.TrimSpace(group)
	model = strings.TrimSpace(model)
	if group == "" || model == "" {
		return false
	}
	models, ok := freeModelsMap.Get(group)
	if !ok {
		return false
	}
	for _, name := range models {
		if strings.EqualFold(strings.TrimSpace(name), model) {
			return true
		}
	}
	return false
}

// FreeGroupsForModel lists the groups where the model is marked free.
func FreeGroupsForModel(model string) []string {
	model = strings.TrimSpace(model)
	if model == "" {
		return nil
	}
	groups := make([]string, 0)
	for group, models := range freeModelsMap.ReadAll() {
		for _, name := range models {
			if strings.EqualFold(strings.TrimSpace(name), model) {
				groups = append(groups, group)
				break
			}
		}
	}
	return groups
}
