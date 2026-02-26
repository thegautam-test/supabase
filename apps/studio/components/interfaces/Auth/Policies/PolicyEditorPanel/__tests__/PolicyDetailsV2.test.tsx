import { screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useDatabaseRolesQuery } from 'data/database-roles/database-roles-query'
import { useTablesQuery } from 'data/tables/tables-query'
import { useAsyncCheckPermissions } from 'hooks/misc/useCheckPermissions'
import { useSelectedProjectQuery } from 'hooks/misc/useSelectedProject'
import { customRender } from 'tests/lib/custom-render'
import { Form_Shadcn_ } from 'ui'
import { PolicyDetailsV2 } from '../PolicyDetailsV2'

vi.mock('hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: vi.fn(),
}))

vi.mock('hooks/misc/useCheckPermissions', () => ({
  useAsyncCheckPermissions: vi.fn(),
}))

vi.mock('data/tables/tables-query', () => ({
  useTablesQuery: vi.fn(),
}))

vi.mock('data/database-roles/database-roles-query', () => ({
  useDatabaseRolesQuery: vi.fn(),
}))

type PolicyFormValues = {
  name: string
  table: string
  behavior: string
  command: string
  roles: string
}

const defaultValues: PolicyFormValues = {
  name: 'test_policy',
  table: 'todos',
  behavior: 'permissive',
  command: 'select',
  roles: '',
}

const TestHarness = ({ authContext }: { authContext: 'database' | 'realtime' }) => {
  const form = useForm<PolicyFormValues>({ defaultValues })

  return (
    <Form_Shadcn_ {...form}>
      <PolicyDetailsV2
        schema="public"
        isEditing={false}
        form={form}
        authContext={authContext}
        onUpdateCommand={() => undefined}
      />
    </Form_Shadcn_>
  )
}

describe('PolicyDetailsV2', () => {
  beforeEach(() => {
    vi.mocked(useSelectedProjectQuery).mockReturnValue({
      data: { ref: 'default', connectionString: 'postgres://localhost' },
    } as ReturnType<typeof useSelectedProjectQuery>)

    vi.mocked(useAsyncCheckPermissions).mockReturnValue({
      can: true,
    } as ReturnType<typeof useAsyncCheckPermissions>)

    vi.mocked(useTablesQuery).mockReturnValue({
      data: [{ id: 1, schema: 'public', name: 'todos' }],
      isSuccess: true,
    } as ReturnType<typeof useTablesQuery>)

    vi.mocked(useDatabaseRolesQuery).mockReturnValue({
      data: [],
    } as ReturnType<typeof useDatabaseRolesQuery>)
  })

  it('uses a wrapping command group layout for database policies', () => {
    customRender(<TestHarness authContext="database" />)

    const commandGroup = screen.getByRole('radiogroup')
    const commandOptions = screen.getAllByRole('radio')

    expect(commandGroup).toHaveClass('!flex')
    expect(commandGroup).toHaveClass('!flex-wrap')
    expect(commandOptions).toHaveLength(5)

    commandOptions.forEach((option) => {
      expect(option).toHaveClass('!w-auto')
      expect(option).toHaveClass('min-w-[3rem]')
    })
  })

  it('keeps wrapping layout for realtime command options', () => {
    customRender(<TestHarness authContext="realtime" />)

    const commandGroup = screen.getByRole('radiogroup')
    const commandOptions = screen.getAllByRole('radio')

    expect(commandGroup).toHaveClass('!flex')
    expect(commandGroup).toHaveClass('!flex-wrap')
    expect(commandOptions).toHaveLength(2)
  })
})
