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
import '@testing-library/jest-dom/vitest'
import 'vitest-axe/extend-expect'
import { afterEach, expect } from 'vitest'
import { configureAxe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { cleanup } from '@testing-library/react'

expect.extend(matchers)

// jsdom has no canvas, and axe's label-content-name-mismatch rule draws text
// on one to recognize icon-font ligatures. Without a context the rule throws,
// and axe then skips it silently ("incomplete", so toHaveNoViolations still
// passes). This stand-in answers "not a ligature" for any text, which is right
// for this library (icons are SVG), so the rule really runs.
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  configurable: true,
  writable: true,
  value(this: HTMLCanvasElement) {
    return {
      canvas: this,
      measureText: (text: string) => ({ width: 30 * text.length }),
      getImageData: () => ({ data: new Uint8ClampedArray(4).fill(255) }),
      fillText() {},
      clearRect() {},
    }
  },
})

// color-contrast needs real layout, which jsdom lacks, so it can never report
// a violation here. Contrast is covered by src/theme/contrast.test.ts instead.
configureAxe({ globalOptions: { rules: [{ id: 'color-contrast', enabled: false }] } })

afterEach(() => {
  cleanup()
})
