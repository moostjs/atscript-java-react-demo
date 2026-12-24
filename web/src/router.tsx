import type { ComponentType } from 'react'
import { createBrowserRouter, redirect, type LoaderFunctionArgs } from 'react-router'

import { loadMe, me } from './api'
import { App, Bare, WithSidebar } from './App'

let asked: Promise<void> | undefined
const askOnce = () => (asked ??= loadMe())

async function signedIn({ request }: LoaderFunctionArgs) {
  await askOnce()
  if (me.get()) return
  const { pathname, search } = new URL(request.url)
  return redirect(`/sign-in?next=${encodeURIComponent(pathname + search)}`)
}

/** The code of a page is loaded when someone opens it. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    Component: App,
    loader: askOnce,
    HydrateFallback: () => null, // until the first page is loaded
    children: [
      {
        Component: Bare,
        children: [
          { path: '/sign-in', lazy: page(() => import('./pages/SignIn')) },
          { path: '/recover', lazy: page(() => import('./pages/Recover')) },
          { path: '/invitation', lazy: page(() => import('./pages/Invitation')) },
        ],
      },
      {
        Component: WithSidebar,
        children: [
          { path: '/outbox', lazy: page(() => import('./pages/Outbox')) },
          {
            loader: signedIn,
            children: [
              { path: '/', lazy: page(() => import('./pages/Dashboard')) },
              { path: '/orders', lazy: page(() => import('./pages/Orders')) },
              { path: '/orders/new', lazy: page(() => import('./pages/NewOrder')) },
              { path: '/orders/:id', lazy: page(() => import('./pages/Order')) },
              { path: '/approve', lazy: page(() => import('./pages/NewOrder')) },
              { path: '/products', lazy: page(() => import('./pages/Products')) },
              { path: '/products/:id', lazy: page(() => import('./pages/Product')) },
              { path: '/customers', lazy: page(() => import('./pages/Customers')) },
              { path: '/customers/:id', lazy: page(() => import('./pages/Customer')) },
              { path: '/categories', lazy: page(() => import('./pages/Categories')) },
              { path: '/categories/:id', lazy: page(() => import('./pages/Category')) },
              { path: '/team', lazy: page(() => import('./pages/Team')) },
              { path: '/team/invite', lazy: page(() => import('./pages/Invite')) },
              { path: '/password', lazy: page(() => import('./pages/Password')) },
              { path: '*' }, // an unknown address: only the sidebar
            ],
          },
        ],
      },
    ],
  },
])
