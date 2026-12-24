import { Outlet, useLocation } from 'react-router'

import { Sidebar } from './components/Sidebar'
import { Toasts } from './components/Toasts'

export function App() {
  return (
    <>
      <Outlet />
      <Toasts />
    </>
  )
}

/** Around the pages for whoever has not signed in. */
export function Bare() {
  return (
    <div className="min-h-screen layer-1">
      <Outlet />
    </div>
  )
}

/** Around all other pages. The key makes each address a page of its own, which starts anew. */
export function WithSidebar() {
  return (
    <div className="flex h-screen overflow-hidden layer-1">
      <Sidebar />
      <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
        <Outlet key={useLocation().pathname} />
      </main>
    </div>
  )
}
