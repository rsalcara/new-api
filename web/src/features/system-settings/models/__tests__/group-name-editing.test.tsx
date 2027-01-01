/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { GroupRatioVisualEditor } from '../group-ratio-visual-editor'

const initialState = {
  GroupRatio: '{"clientes":1}',
  TopupGroupRatio: '{"clientes":1}',
  UserUsableGroups: '{"clientes":"Clientes"}',
  GroupGroupRatio: '{}',
  AutoGroups: '[]',
  GroupSpecialUsableGroup: '{}',
}

type EditorState = typeof initialState

function Fixture(props: {
  savedGroupRatio?: string
  onEmit?: (field: string, value: string) => void
}) {
  const [state, setState] = useState<EditorState>(initialState)

  return (
    <GroupRatioVisualEditor
      section='pricing'
      onSectionChange={() => {}}
      defaultUseAutoGroupField={<div />}
      groupRatio={state.GroupRatio}
      topupGroupRatio={state.TopupGroupRatio}
      userUsableGroups={state.UserUsableGroups}
      groupGroupRatio={state.GroupGroupRatio}
      autoGroups={state.AutoGroups}
      maxTokenAutoGroupsField={<div />}
      groupSpecialUsableGroup={state.GroupSpecialUsableGroup}
      savedGroupRatio={props.savedGroupRatio}
      onChange={(field, value) => {
        props.onEmit?.(field, value)
        setState((prev) => ({ ...prev, [field]: value }) as EditorState)
      }}
    />
  )
}

function nameInputs() {
  return screen.getAllByRole<HTMLInputElement>('textbox', {
    name: 'Group name',
  })
}

describe('group name editing', () => {
  it('locks saved names and lets a new row be named before saving', async () => {
    const user = userEvent.setup()
    const onEmit = vi.fn()
    render(<Fixture savedGroupRatio='{"clientes":1}' onEmit={onEmit} />)

    expect(nameInputs().map((input) => input.value)).toEqual(['clientes'])
    expect(nameInputs()[0]).toHaveAttribute('readonly')

    await user.click(screen.getByRole('button', { name: 'Add group' }))

    const added = nameInputs()[0]
    expect(added).toHaveValue('group_1')
    expect(added).not.toHaveAttribute('readonly')

    await user.clear(added)
    await user.type(added, 'gratis')

    expect(nameInputs().map((input) => input.value)).toEqual([
      'gratis',
      'clientes',
    ])
    expect(nameInputs()[0]).not.toHaveAttribute('readonly')
    expect(nameInputs()[1]).toHaveAttribute('readonly')
    expect(nameInputs()[1]).toHaveValue('clientes')

    const lastGroupRatio = onEmit.mock.calls
      .filter(([field]) => field === 'GroupRatio')
      .at(-1)?.[1]
    expect(JSON.parse(String(lastGroupRatio))).toEqual({
      gratis: 1,
      clientes: 1,
    })

    const lastUsableGroups = onEmit.mock.calls
      .filter(([field]) => field === 'UserUsableGroups')
      .at(-1)?.[1]
    expect(JSON.parse(String(lastUsableGroups))).toEqual({
      gratis: '',
      clientes: 'Clientes',
    })

    expect(
      screen.queryByText(/Duplicate group names/)
    ).not.toBeInTheDocument()
  })

  it('warns when a new row reuses a saved group name', async () => {
    const user = userEvent.setup()
    render(<Fixture savedGroupRatio='{"clientes":1}' />)

    await user.click(screen.getByRole('button', { name: 'Add group' }))
    const added = nameInputs()[0]
    await user.clear(added)
    await user.type(added, 'clientes')

    expect(screen.getByText('Duplicate group names: clientes')).toBeVisible()
  })

  it('ignores commas so a name cannot split a channel group list', async () => {
    const user = userEvent.setup()
    render(<Fixture savedGroupRatio='{"clientes":1}' />)

    await user.click(screen.getByRole('button', { name: 'Add group' }))
    const added = nameInputs()[0]
    await user.clear(added)
    await user.type(added, 'gratis,vip')

    expect(added).toHaveValue('gratisvip')
  })

  it('keeps every name locked when the saved snapshot is unknown', async () => {
    const user = userEvent.setup()
    render(<Fixture />)

    expect(nameInputs()[0]).toHaveAttribute('readonly')

    await user.click(screen.getByRole('button', { name: 'Add group' }))

    expect(nameInputs().map((input) => input.value)).toEqual([
      'group_1',
      'clientes',
    ])
    for (const input of nameInputs()) {
      expect(input).toHaveAttribute('readonly')
    }
  })
})
