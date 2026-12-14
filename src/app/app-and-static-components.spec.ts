import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppComponent } from './app.component';
import { AuthService } from './core/auth/auth.service';
import { OnboardingService } from './core/onboarding/onboarding.service';
import { ForgotPasswordConfirmationComponent } from './features/account/forgot-password/forgot-password-confirmation.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ForbiddenComponent } from './features/forbidden/forbidden.component';
import { routes } from './app.routes';

afterEach(() => vi.restoreAllMocks());

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let currentSession: { displayName: string } | null;
  let administrator: boolean;
  let auth: {
    initialise: ReturnType<typeof vi.fn>;
    signOut: ReturnType<typeof vi.fn>;
    session: ReturnType<typeof vi.fn>;
    isAdministrator: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    currentSession = null;
    administrator = false;
    auth = {
      initialise: vi.fn(() => of(null)),
      signOut: vi.fn(() => of(undefined)),
      session: vi.fn(() => currentSession),
      isAdministrator: vi.fn(() => administrator)
    };
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth }
      ]
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(AppComponent);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('initialises authentication on startup', () => {
    fixture.detectChanges();

    expect(auth.initialise).toHaveBeenCalledOnce();
  });

  it('shows the service navigation but hides menus when signed out', () => {
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.govuk-header__homepage-link')
        ?.getAttribute('href')
    ).toBe('/');

    expect(
      fixture.nativeElement.querySelector('.govuk-phase-banner')
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('.govuk-phase-banner__content__tag')?.textContent.trim()
    ).toBe('Alpha');
    expect(
      fixture.nativeElement.querySelector('.govuk-phase-banner__text a[href="mailto:giointegrationcapabilitycentre@defra.gov.uk"]')
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('.govuk-footer__link[href="mailto:giointegrationcapabilitycentre@defra.gov.uk"]')
    ).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain(
      'Accessibility statement (coming soon)'
    );

    expect(
      fixture.nativeElement.querySelector('a[href="#"]')
    ).toBeNull();

    expect(
      fixture.nativeElement.querySelector('.govuk-service-navigation')
    ).not.toBeNull();

    expect(
      fixture.nativeElement.querySelector('a[href="/dashboard"]')
    ).toBeNull();

    expect(
      fixture.nativeElement.querySelector('a[href="/admin"]')
    ).toBeNull();

    expect(
      fixture.nativeElement.querySelector('a[href="/admin/users"]')
    ).toBeNull();

    expect(
      fixture.nativeElement.querySelector('a[href="/admin/users/create"]')
    ).toBeNull();
  });

  it('shows Home and Dashboard after sign-in but no Admin menu for a regular user', () => {
    currentSession = { displayName: 'Portal User' };
    fixture.detectChanges();

    const navigation = fixture.nativeElement.querySelector(
      '.govuk-service-navigation'
    ) as HTMLElement;

    expect(navigation.textContent).toContain('Home');
    expect(navigation.textContent).toContain('Dashboard');
    expect(navigation.textContent).not.toContain('Admin');
    expect(navigation.textContent).not.toContain('User Management');
  });

  it('shows User Management inside the Admin menu for administrators', () => {
    currentSession = { displayName: 'Portal Admin' };
    administrator = true;
    fixture.detectChanges();

    const adminMenu = fixture.nativeElement.querySelector(
      '.app-admin-menu details'
    ) as HTMLDetailsElement;

    expect(adminMenu).not.toBeNull();
    expect(adminMenu.querySelector('summary')?.textContent).toContain('Admin');
    expect(adminMenu.querySelector('a[href="/admin"]')?.textContent).toContain(
      'Administration'
    );
    expect(
      adminMenu.querySelector('a[href="/admin/users"]')?.textContent
    ).toContain('User Management');
    expect(
      adminMenu.querySelector('a[href="/admin/users/create"]')?.textContent
    ).toContain('Create user');
  });

  it('signs out and navigates to the login page', () => {
    currentSession = { displayName: 'Portal User' };
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.app-service-account__sign-out').click();

    expect(auth.signOut).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('keeps the admin menu open for focus inside and closes it after focus leaves', () => {
    currentSession = { displayName: 'Portal Admin' };
    administrator = true;
    fixture.detectChanges();

    const menu = fixture.nativeElement.querySelector(
      '.app-admin-menu details'
    ) as HTMLDetailsElement;
    menu.open = true;

    menu.dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: menu.querySelector('a')
    }));
    expect(menu.open).toBe(true);

    menu.dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: document.body
    }));
    expect(menu.open).toBe(false);

    menu.open = true;
    menu.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(menu.open).toBe(false);
  });

  it('closes the admin menu after navigation and tolerates missing menu elements', () => {
    fixture.componentInstance.onAdminMenuFocusOut({
      relatedTarget: null
    } as unknown as FocusEvent);

    currentSession = { displayName: 'Portal Admin' };
    administrator = true;
    fixture.detectChanges();
    const menu = fixture.nativeElement.querySelector(
      '.app-admin-menu details'
    ) as HTMLDetailsElement;
    menu.open = true;
    menu.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true
    }));
    expect(menu.open).toBe(false);

    menu.open = true;
    (router.events as unknown as Subject<NavigationEnd>).next(
      new NavigationEnd(1, '/admin/users', '/admin/projects')
    );

    expect(menu.open).toBe(false);
  });
});

describe('DashboardComponent', () => {
  it('shows a signed-in user, projects and administrator links', async () => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        {
          provide: OnboardingService,
          useValue: { getRequests: () => of([]) }
        },
        {
          provide: AuthService,
          useValue: {
            session: () => ({
              id: 'user-1',
              email: 'admin@example.com',
              displayName: 'Portal Admin',
              roles: ['Administrator'],
              projects: [{ id: 'project-1', name: 'Project One' }]
            }),
            isAdministrator: () => true
          }
        }
      ]
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('API Management Service');
    expect(fixture.nativeElement.textContent).toContain('Project One');
    expect(fixture.nativeElement.textContent).toContain('Manage portal administration');
  });

  it('shows the empty-project message for users without projects', async () => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        {
          provide: OnboardingService,
          useValue: { getRequests: () => of([]) }
        },
        {
          provide: AuthService,
          useValue: {
            session: () => ({
              id: 'user-1',
              email: 'user@example.com',
              displayName: 'Portal User',
              roles: ['User'],
              projects: []
            }),
            isAdministrator: () => false
          }
        }
      ]
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No projects are currently assigned');
    expect(fixture.nativeElement.textContent).not.toContain('Administration');
  });
});

describe('simple page components', () => {
  it('renders the forbidden message and dashboard link', async () => {
    TestBed.configureTestingModule({
      imports: [ForbiddenComponent],
      providers: [provideRouter([])]
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(ForbiddenComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('You do not have permission');
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/dashboard');
  });

  it('renders the password reset confirmation and return link', async () => {
    TestBed.configureTestingModule({
      imports: [ForgotPasswordConfirmationComponent],
      providers: [provideRouter([])]
    });
    await TestBed.compileComponents();
    const fixture = TestBed.createComponent(ForgotPasswordConfirmationComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Check your email');
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/login');
  });
});

describe('routes', () => {
  it('includes all public, authenticated and administrative pages', () => {
    const paths = routes.map(route => route.path);

    expect(paths).toContain('');
    expect(paths).toContain('login');
    expect(paths).toContain('activate');
    expect(paths).toContain('forgot-password');
    expect(paths).toContain('forgot-password/confirmation');
    expect(paths).toContain('reset-password');
    expect(paths).toContain('dashboard');
    expect(paths).toContain('admin');
    expect(paths).toContain('admin/users');
    expect(paths).toContain('admin/users/create');
    expect(paths).toContain('forbidden');
    expect(paths.at(-1)).toBe('**');
  });

  it('keeps the landing page public instead of redirecting to login', () => {
    const landing = routes.find(route => route.path === '');

    expect(landing?.redirectTo).toBeUndefined();
    expect(landing?.canActivate).toBeUndefined();
    expect(landing?.pathMatch).toBe('full');
    expect(landing?.loadComponent).toBeDefined();
  });

  it('protects dashboard and administrator routes with the appropriate guards', () => {
    const dashboard = routes.find(route => route.path === 'dashboard');
    const administration = routes.find(route => route.path === 'admin');
    const userManagement = routes.find(route => route.path === 'admin/users');

    expect(dashboard?.canActivate).toHaveLength(1);
    expect(administration?.canActivate).toHaveLength(2);
    expect(userManagement?.canActivate).toHaveLength(2);
  });
});
