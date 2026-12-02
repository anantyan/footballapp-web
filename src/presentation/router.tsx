import { AppShell } from "@/presentation/components/AppShell";
import { ClubsPage } from "@/presentation/pages/ClubsPage";
import { MatchDetailPage } from "@/presentation/pages/MatchDetailPage";
import { MatchesPage } from "@/presentation/pages/MatchesPage";
import { NewsPage } from "@/presentation/pages/NewsPage";
import { StandingsPage } from "@/presentation/pages/StandingsPage";
import {
  Outlet,
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});

const matchesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: MatchesPage,
});

const standingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/standings",
  component: StandingsPage,
});

const clubsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/clubs",
  component: ClubsPage,
});

const newsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/news",
  component: NewsPage,
});

const detailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/match/$league/$eventId",
  component: MatchDetailPage,
});

const routeTree = rootRoute.addChildren([
  matchesRoute,
  standingsRoute,
  clubsRoute,
  newsRoute,
  detailRoute,
]);

export const router = createRouter({
  routeTree,
  history: createHashHistory(),
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
