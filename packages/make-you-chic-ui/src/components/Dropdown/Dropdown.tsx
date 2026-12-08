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
import './Dropdown.css'
import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react'
import { createPortal } from 'react-dom'
import { computeFloatingPosition } from '../../utils/computeFloatingPosition'

export interface MenuItem {
  label: string
  /** Renders as <a href> instead of <button> when set, e.g. for real navigation. */
  href?: string
  /** Called on selection. With `href`, call event.preventDefault() to take over navigation (e.g. a router). */
  onClick?: (event: React.MouseEvent | React.KeyboardEvent) => void
  /** Blocks selection (click/Enter/Space) without removing the item from arrow-key navigation, per the WAI-ARIA menu pattern. */
  disabled?: boolean
  /** Shown below the label (e.g. the reason an item is disabled) and linked via aria-describedby. */
  description?: string
}

export interface DropdownProps {
  /** A single element that receives click/keyboard handlers and aria-haspopup/aria-expanded. */
  trigger: ReactElement
  items: MenuItem[]
  /** @default 'bottom-start' */
  placement?: 'bottom-start' | 'bottom-end'
  /** Merged onto the menu element's className, e.g. to override its default max-width/margin. */
  menuClassName?: string
  /** Merged onto the menu element's inline style (after the computed position). */
  menuStyle?: React.CSSProperties
}

/**
 * Data-driven menu (Application Design Question 1 = B) with click-to-toggle
 * opening and full WAI-ARIA menu keyboard support (Functional Design
 * Question 2 = A, Question 3 = A).
 */
export function Dropdown({
  trigger,
  items,
  placement = 'bottom-start',
  menuClassName,
  menuStyle,
}: DropdownProps): React.JSX.Element {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [activeIndex, setActiveIndex] = useState(0)
  const triggerRef = useRef<HTMLElement | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLElement | null>>([])

  function close(returnFocus: boolean): void {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  function openMenu(): void {
    setActiveIndex(0)
    setOpen(true)
  }

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return
    const triggerRect = triggerRef.current.getBoundingClientRect()
    const menuRect = menuRef.current.getBoundingClientRect()
    setPosition(computeFloatingPosition(triggerRect, menuRect, placement))
    itemRefs.current[0]?.focus()
  }, [open, placement])

  // Close on outside click.
  useEffect(() => {
    if (!open) return
    function handleDocumentMouseDown(event: MouseEvent): void {
      const target = event.target as Node
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      close(false)
    }
    document.addEventListener('mousedown', handleDocumentMouseDown)
    return () => document.removeEventListener('mousedown', handleDocumentMouseDown)
  }, [open])

  function handleMenuKeyDown(event: React.KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = (activeIndex + 1) % items.length
      setActiveIndex(next)
      itemRefs.current[next]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const next = (activeIndex - 1 + items.length) % items.length
      setActiveIndex(next)
      itemRefs.current[next]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
      itemRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(items.length - 1)
      itemRefs.current[items.length - 1]?.focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    }
  }

  if (!isValidElement(trigger)) return trigger as React.JSX.Element

  // The ref callback below runs during commit (when React attaches/detaches
  // the DOM node), not during render, so writing to the ref here is safe;
  // react-hooks/refs cannot statically verify that through cloneElement.
  // eslint-disable-next-line react-hooks/refs
  const clonedTrigger = cloneElement(trigger as ReactElement<Record<string, unknown>>, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node
    },
    onClick: () => (open ? close(false) : openMenu()),
    'aria-haspopup': 'true',
    'aria-expanded': open,
    'data-testid': 'dropdown-trigger',
  })

  return (
    <>
      {clonedTrigger}
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            id={id}
            tabIndex={-1}
            className={
              menuClassName ? `mycui-dropdown-menu ${menuClassName}` : 'mycui-dropdown-menu'
            }
            style={{ top: position.top, left: position.left, ...menuStyle }}
            onKeyDown={handleMenuKeyDown}
            data-testid="dropdown-menu"
          >
            {items.map((item, index) => {
              const itemRef = (el: HTMLElement | null) => {
                itemRefs.current[index] = el
              }
              const handleActivate = (event: React.MouseEvent | React.KeyboardEvent): void => {
                if (item.disabled) return
                item.onClick?.(event)
                close(true)
              }
              const labelId = `${id}-item-${index}-label`
              const descriptionId =
                item.description !== undefined ? `${id}-item-${index}-desc` : undefined
              const label = (
                <span className="mycui-dropdown-item-label" id={labelId}>
                  {item.label}
                </span>
              )

              // The description is rendered as a SIBLING of the menuitem
              // control, not a descendant: axe-core's
              // label-content-name-mismatch check (WCAG 2.5.3, default-on
              // from axe-core 4.14) compares an element's visible text
              // content against its accessible name, and aria-hidden has no
              // effect on that comparison (it only looks at CSS-based
              // visibility). Keeping the description inside the control
              // while aria-labelledby scopes the name to the label alone
              // (added to fix a double-announcement bug) would make the
              // visible text ("label + description") mismatch the name
              // ("label" only). aria-describedby still links it as the
              // description regardless of DOM position, since it resolves
              // by id, not containment. The wrapping element below only
              // supplies the shared visual styling (background/padding) so
              // the row still looks like one item; activation stays on the
              // control itself, as before.
              const control =
                item.href !== undefined ? (
                  <a
                    ref={itemRef}
                    href={item.disabled ? undefined : item.href}
                    role="menuitem"
                    tabIndex={-1}
                    aria-disabled={item.disabled || undefined}
                    aria-labelledby={labelId}
                    aria-describedby={descriptionId}
                    className="mycui-dropdown-item-control"
                    onClick={handleActivate}
                    onKeyDown={(e) => {
                      // Native <a> elements activate on Enter but not
                      // Space; the ARIA menuitem pattern requires both.
                      if (e.key === ' ') {
                        e.preventDefault()
                        e.currentTarget.click()
                      }
                    }}
                    data-testid={`dropdown-item-${index}`}
                  >
                    {label}
                  </a>
                ) : (
                  <button
                    ref={itemRef}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    aria-disabled={item.disabled || undefined}
                    aria-labelledby={labelId}
                    aria-describedby={descriptionId}
                    className="mycui-dropdown-item-control"
                    onClick={handleActivate}
                    data-testid={`dropdown-item-${index}`}
                  >
                    {label}
                  </button>
                )

              return (
                <div
                  key={item.label}
                  className="mycui-dropdown-item"
                  data-disabled={item.disabled || undefined}
                >
                  {control}
                  {item.description !== undefined && (
                    <span className="mycui-dropdown-item-description" id={descriptionId}>
                      {item.description}
                    </span>
                  )}
                </div>
              )
            })}
          </div>,
          document.body,
        )}
    </>
  )
}
