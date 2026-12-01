import { describe, expect, it } from 'vitest';
import { routes } from './app.routes';

describe('routes', () => {
  it('resolves every lazily loaded page component', async () => {
    const componentRoutes = routes.filter(route => route.loadComponent);

    expect(componentRoutes.length).toBeGreaterThan(0);
    expect(componentRoutes.map(route => route.path)).not.toContain('**');
    await Promise.all(componentRoutes.map(route => route.loadComponent!()));
  });
});
