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
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { ModalStackProvider, ThemeProvider, ToastProvider } from 'make-you-chic-ui'
// Web fonts are not bundled by the design system itself (see
// docs/integration-guide.md's font setup section); the consuming app
// imports the @fontsource packages directly. The UI is Japanese-only (NFR7),
// but `latin` is needed as well: since @fontsource v6 the `japanese` subset no
// longer contains ASCII letters, digits, or punctuation.
import '@fontsource/noto-sans-jp/japanese-400.css'
import '@fontsource/noto-sans-jp/japanese-500.css'
import '@fontsource/noto-sans-jp/japanese-600.css'
import '@fontsource/noto-sans-jp/japanese-700.css'
import '@fontsource/noto-sans-jp/latin-400.css'
import '@fontsource/noto-sans-jp/latin-500.css'
import '@fontsource/noto-sans-jp/latin-600.css'
import '@fontsource/noto-sans-jp/latin-700.css'
import '@fontsource/noto-serif-jp/japanese-400.css'
import '@fontsource/noto-serif-jp/japanese-500.css'
import '@fontsource/noto-serif-jp/japanese-600.css'
import '@fontsource/noto-serif-jp/japanese-700.css'
import '@fontsource/noto-serif-jp/latin-400.css'
import '@fontsource/noto-serif-jp/latin-500.css'
import '@fontsource/noto-serif-jp/latin-600.css'
import '@fontsource/noto-serif-jp/latin-700.css'
import { App } from './App'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('#root element not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <ModalStackProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ModalStackProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
