import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import { AsPresetsAppProvider } from '@atscript/react-table'
import { setDefaultClientFactory } from '@atscript/ui'
import { installDynamicResolver } from '@atscript/ui-fns'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

import { clientFactory } from './api'
import { router } from './router'

// some forms have functions in them (@ui.form.fn.*), as the summary of an order
installDynamicResolver()
// lists to choose from, tables and forms all ask the server through this
setDefaultClientFactory(clientFactory)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AsPresetsAppProvider app="teahouse">
      <RouterProvider router={router} />
    </AsPresetsAppProvider>
  </StrictMode>
)
