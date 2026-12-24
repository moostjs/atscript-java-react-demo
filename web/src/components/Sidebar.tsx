import { useLayoutEffect, useSyncExternalStore } from 'react'
import { Link, NavLink } from 'react-router'

import { signOut, useMe } from '../api'
import { apiDescription, repository } from '../source'

// The server says which tables this user may read; the menu follows.
const pages = [
  { to: '/orders', text: 'Orders', icon: 'i-ph:receipt', table: 'OrderRow' },
  { to: '/products', text: 'Products', icon: 'i-ph:package', table: 'Product' },
  { to: '/customers', text: 'Customers', icon: 'i-ph:storefront', table: 'Customer' },
  { to: '/categories', text: 'Categories', icon: 'i-ph:folders', table: 'Category' },
  { to: '/team', text: 'Team', icon: 'i-ph:users-three', table: 'Member' },
]

const system = matchMedia('(prefers-color-scheme: dark)')

function isDark() {
  const theme = localStorage.getItem('theme')
  return theme === 'dark' || (theme !== 'light' && system.matches)
}

function onTheme(changed: () => void) {
  addEventListener('storage', changed)
  system.addEventListener('change', changed)
  return () => {
    removeEventListener('storage', changed)
    system.removeEventListener('change', changed)
  }
}

function toggleTheme() {
  localStorage.setItem('theme', isDark() ? 'light' : 'dark')
  // the browser tells only the other tabs
  dispatchEvent(new StorageEvent('storage'))
}

function Item({ to, icon, text }: { to: string; icon: string; text: string }) {
  return (
    <NavLink to={to} end className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}>
      <span className={icon} />
      <span>{text}</span>
    </NavLink>
  )
}

export function Sidebar() {
  const me = useMe()
  const dark = useSyncExternalStore(onTheme, isDark)
  useLayoutEffect(() => void document.documentElement.classList.toggle('dark', dark), [dark])

  return (
    <nav className="flex flex-col gap-[0.2em] p-$s w-[14.5em] layer-0 border-r-1 shrink-0 overflow-y-auto">
      <Link to="/" className="flex items-center gap-$s px-$s pt-$s pb-$m mb-$s border-b-1 no-underline text-current">
        <img src="/logo.svg" alt="" className="w-[1.7em] h-[1.7em]" />
        <span className="font-700 tracking-[-0.01em]">Teahouse</span>
      </Link>
      {me && <Item to="/" icon="i-ph:chart-bar" text="Dashboard" />}
      {pages
        .filter(page => me?.reads.includes(page.table))
        .map(({ to, icon, text }) => (
          <Item key={to} to={to} icon={icon} text={text} />
        ))}
      <div className="mt-$m px-$s pb-$xs text-callout text-current/60">Behind the scenes</div>
      <Item to="/outbox" icon="i-ph:envelope-simple" text="Outbox" />
      {me && (
        <a href={apiDescription} target="_blank" className="nav-link">
          <span className="i-ph:plugs-connected" />
          <span>API description</span>
        </a>
      )}
      <a href={repository} target="_blank" className="nav-link">
        <span className="i-ph:github-logo" />
        <span>Source code</span>
      </a>
      <div className="mt-auto pt-$s border-t-1 flex flex-col gap-[0.2em]">
        <button className="nav-link w-full text-left cursor-pointer" onClick={toggleTheme}>
          <span className={dark ? 'i-ph:sun' : 'i-ph:moon'} />
          <span>{dark ? 'Light' : 'Dark'}</span>
        </button>
        {me ? (
          <>
            <Item to="/password" icon="i-ph:password" text="Change password" />
            <button className="nav-link w-full text-left cursor-pointer" onClick={signOut}>
              <span className="i-ph:sign-out" />
              <span>Sign out {me.name}</span>
            </button>
            <div className="px-$s pb-$xs text-callout text-current/60">{me.roles.join(', ')}</div>
          </>
        ) : (
          <Item to="/sign-in" icon="i-ph:sign-in" text="Sign in" />
        )}
      </div>
    </nav>
  )
}
