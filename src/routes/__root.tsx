import { Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'

import { ManagementSessionBootstrap } from '@/components/session/management-session-bootstrap'
import { UserSessionBootstrap } from '@/components/session/user-session-bootstrap'
import { RouteShell } from '@/components/shell/route-shell'

export const Route = createRootRoute({
  component: RootRoute,
})

function RootRoute() {
  const needsManagementSession = useRouterState({
    select: ({ location: { pathname } }) =>
      pathname === '/' || pathname.startsWith('/admin/') || pathname.endsWith('/index.html'),
  })

  return (
    <>
      {needsManagementSession && <ManagementSessionBootstrap />}
      <UserSessionBootstrap />
      <RouteShell>
        <Outlet />
      </RouteShell>
    </>
  )
}
