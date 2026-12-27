/*
 * Copyright 2026 agwlvssainokuni
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { FormField } from '../FormField'
import { RadioGroup } from './RadioGroup'

const options = [
  { label: '読み取りのみ', value: 'read' },
  { label: '読み取り/書き込み', value: 'write' },
]

describe('RadioGroup', () => {
  it('has role="radiogroup" and renders one radio per option', () => {
    render(<RadioGroup name="perm" options={options} defaultValue="read" />)
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(2)
  })

  it('reflects defaultValue as the checked option (uncontrolled)', () => {
    render(<RadioGroup name="perm" options={options} defaultValue="read" />)
    expect(screen.getByTestId('radio-read')).toBeChecked()
    expect(screen.getByTestId('radio-write')).not.toBeChecked()
  })

  it('switches the checked option on click (uncontrolled)', async () => {
    render(<RadioGroup name="perm" options={options} defaultValue="read" />)
    await userEvent.click(screen.getByTestId('radio-write'))
    expect(screen.getByTestId('radio-write')).toBeChecked()
    expect(screen.getByTestId('radio-read')).not.toBeChecked()
  })

  it('calls onChange with the selected value when controlled', async () => {
    const onChange = vi.fn()
    render(<RadioGroup name="perm" options={options} value="read" onChange={onChange} />)
    await userEvent.click(screen.getByTestId('radio-write'))
    expect(onChange).toHaveBeenCalledWith('write')
  })

  it('has no detectable accessibility violations', async () => {
    const { container } = render(<RadioGroup name="perm" options={options} defaultValue="read" />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('renders as a fieldset/legend and exposes the legend as the accessible name when legend is provided', () => {
    render(<RadioGroup name="perm" options={options} defaultValue="read" legend="アクセス権限" />)
    const group = screen.getByRole('group', { name: 'アクセス権限' })
    expect(group.tagName).toBe('FIELDSET')
  })

  it('applies lang to an individual option label', () => {
    render(
      <RadioGroup
        name="lang-demo"
        options={[
          { label: '日本語', value: 'ja' },
          { label: 'English', value: 'en', lang: 'en' },
        ]}
        defaultValue="ja"
      />,
    )
    expect(screen.getByText('English')).toHaveAttribute('lang', 'en')
    expect(screen.getByText('日本語')).not.toHaveAttribute('lang')
  })

  it('has no detectable accessibility violations with a legend', async () => {
    const { container } = render(
      <RadioGroup name="perm" options={options} defaultValue="read" legend="アクセス権限" />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  describe('aria-required', () => {
    it('is set on the radiogroup div without a legend', async () => {
      const { container } = render(<RadioGroup name="perm" options={options} aria-required />)
      const group = screen.getByRole('radiogroup')
      expect(group.tagName).toBe('DIV')
      expect(group).toHaveAttribute('aria-required', 'true')
      expect(await axe(container)).toHaveNoViolations()
    })

    it('turns the fieldset into a radiogroup, still named by the legend', async () => {
      const { container } = render(
        <RadioGroup name="perm" options={options} legend="アクセス権限" aria-required />,
      )
      const group = screen.getByRole('radiogroup', { name: 'アクセス権限' })
      expect(group.tagName).toBe('FIELDSET')
      expect(group).toHaveAttribute('aria-required', 'true')
      expect(screen.queryByRole('group')).not.toBeInTheDocument()
      expect(await axe(container)).toHaveNoViolations()
    })

    it('keeps role="radiogroup" on the fieldset when explicitly false', () => {
      render(
        <RadioGroup name="perm" options={options} legend="アクセス権限" aria-required={false} />,
      )
      expect(screen.getByRole('radiogroup', { name: 'アクセス権限' })).toHaveAttribute(
        'aria-required',
        'false',
      )
    })

    it('leaves the markup unchanged when not specified', () => {
      const { rerender } = render(
        <RadioGroup name="perm" options={options} legend="アクセス権限" />,
      )
      const fieldset = screen.getByRole('group', { name: 'アクセス権限' })
      expect(fieldset).not.toHaveAttribute('role')
      expect(fieldset).not.toHaveAttribute('aria-required')

      rerender(<RadioGroup name="perm" options={options} />)
      expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-required')
    })

    it('is never put on the individual radios, nor turned into native required', () => {
      render(<RadioGroup name="perm" options={options} legend="アクセス権限" aria-required />)
      for (const radio of screen.getAllByRole('radio')) {
        expect(radio).not.toHaveAttribute('aria-required')
        expect(radio).not.toBeRequired()
      }
    })
  })

  // A <label for> does not name a role="radiogroup" div (not a labelable
  // element), so the FormField label has to be referenced explicitly.
  describe('inside FormField', () => {
    it('is named by the FormField label, without the required mark', async () => {
      const { container } = render(
        <FormField label="アクセス権限" required>
          <RadioGroup name="perm" options={options} aria-required />
        </FormField>,
      )
      expect(screen.getByRole('radiogroup', { name: 'アクセス権限' })).toBeInTheDocument()
      expect(await axe(container)).toHaveNoViolations()
    })

    it('keeps the legend as the name when a legend is provided', () => {
      render(
        <FormField label="権限の設定">
          <RadioGroup name="perm" options={options} legend="アクセス権限" />
        </FormField>,
      )
      const group = screen.getByRole('group', { name: 'アクセス権限' })
      expect(group).not.toHaveAttribute('aria-labelledby')
    })
  })

  it('has no aria-labelledby outside of FormField', () => {
    render(<RadioGroup name="perm" options={options} />)
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-labelledby')
  })
})
