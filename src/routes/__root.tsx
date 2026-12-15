import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import appCss from '@/styles/app.css?url'

const navigation = [
  { to: '/', label: 'Overview' },
  { to: '/results', label: 'Results' },
  { to: '/import', label: 'Import' },
  { to: '/catalog', label: 'Catalogue' },
] as const

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#0d0d12' },
      { title: 'Labnote — your lab results' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="brand">
          labnote<span className="brand-dot">.</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-1">
            {navigation.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="nav-link" activeOptions={{ exact: item.to === '/' }}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="py-8 text-xs text-muted-foreground">
        Stored only in your local database. Not medical advice — talk to your doctor about results.
      </footer>
    </div>
  )
}
