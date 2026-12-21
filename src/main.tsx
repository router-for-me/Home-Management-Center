import { StrictMode } from 'react'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'

import '@fontsource-variable/inter'
import { createRoot } from 'react-dom/client'

import { AppProviders } from '@/app/providers/app-providers'
import { parseRouterSearch } from '@/app/router/parse-search'
import { initI18n } from '@/lib/i18n/i18n'
import { shellScrollToTopSelectors } from '@/lib/shell-scroll'
import { routeTree } from '@/routeTree.gen'
import '@/styles/globals.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

const router = createRouter({
  routeTree,
  parseSearch: parseRouterSearch,
  context: {
    queryClient,
  },
  defaultPreload: 'intent',
  scrollRestoration: true,
  // The shells scroll an inner <main>, not the window; a fresh navigation has
  // to rewind that container the way the window is rewound.
  scrollToTopSelectors: shellScrollToTopSelectors,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// The active locale is an async chunk now, so the first paint has to wait for
// it rather than render a screen full of translation keys.
void initI18n().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AppProviders>
          <RouterProvider router={router} />
        </AppProviders>
      </QueryClientProvider>
    </StrictMode>,
  )
})
