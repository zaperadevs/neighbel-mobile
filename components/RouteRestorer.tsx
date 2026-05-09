import { useRouteRestoration } from '@/hooks/useRouteRestoration';

export function RouteRestorer() {
  useRouteRestoration();
  return null;
}
