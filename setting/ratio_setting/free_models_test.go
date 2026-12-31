package ratio_setting

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestIsModelFreeInGroup(t *testing.T) {
	t.Cleanup(func() {
		require.NoError(t, UpdateFreeModelsByJSONString(`{}`))
	})

	require.NoError(t, UpdateFreeModelsByJSONString(`{"Grátis":["qwen4-35b-abliterated"]}`))

	assert.True(t, IsModelFreeInGroup("Grátis", "qwen4-35b-abliterated"))
	assert.True(t, IsModelFreeInGroup(" Grátis ", " Qwen4-35B-Abliterated "))

	assert.False(t, IsModelFreeInGroup("clientes", "qwen4-35b-abliterated"))
	assert.False(t, IsModelFreeInGroup("Grátis", "mimo-v2.6-flash"))
	assert.False(t, IsModelFreeInGroup("", "qwen4-35b-abliterated"))
	assert.False(t, IsModelFreeInGroup("Grátis", ""))
}

func TestFreeGroupsForModel(t *testing.T) {
	t.Cleanup(func() {
		require.NoError(t, UpdateFreeModelsByJSONString(`{}`))
	})

	require.NoError(t, UpdateFreeModelsByJSONString(`{"Grátis":["qwen4-35b-abliterated"],"clientes":["glm-5.3-flash"]}`))

	assert.ElementsMatch(t, []string{"Grátis"}, FreeGroupsForModel("qwen4-35b-abliterated"))
	assert.ElementsMatch(t, []string{"clientes"}, FreeGroupsForModel("glm-5.3-flash"))
	assert.Empty(t, FreeGroupsForModel("mimo-v2.6-flash"))
	assert.Empty(t, FreeGroupsForModel(""))
}

func TestUpdateFreeModelsReplacesTheWholeMap(t *testing.T) {
	t.Cleanup(func() {
		require.NoError(t, UpdateFreeModelsByJSONString(`{}`))
	})

	require.NoError(t, UpdateFreeModelsByJSONString(`{"Grátis":["a","b"]}`))
	require.NoError(t, UpdateFreeModelsByJSONString(`{"Grátis":["c"]}`))

	assert.False(t, IsModelFreeInGroup("Grátis", "a"))
	assert.True(t, IsModelFreeInGroup("Grátis", "c"))
	assert.Len(t, GetFreeModels(), 1)
}
