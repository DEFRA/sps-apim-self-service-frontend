import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { SessionResponse } from '../../core/auth/auth.models';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let currentSession: SessionResponse | null;
  let administrator: boolean;

  beforeEach(async () => {
    currentSession = {
      id: 'user-1',
      email: 'user@example.test',
      displayName: 'Portal User',
      roles: ['API Developer'],
      projects: []
    };
    administrator = false;

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            session: () => currentSession,
            isAdministrator: () => administrator
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it('shows a user-focused dashboard and clearly marks upcoming features', () => {
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Welcome, Portal User.');
    expect(text).toContain('Your dashboard');
    expect(text).toContain('These are the projects currently assigned to your account.');
    expect(text).toContain('Onboard an API');
    expect(text).toContain('Your API onboarding requests');
    expect(text).toContain('Coming soon');
    expect(text).toContain('When request tracking is available');

    const startButton: HTMLButtonElement =
      fixture.nativeElement.querySelector('.govuk-button--start');
    expect(startButton.disabled).toBe(true);
    expect(startButton.getAttribute('aria-describedby')).toBe('onboarding-status');
  });

  it('shows assigned projects and an empty state when there are none', () => {
    expect(fixture.nativeElement.textContent).toContain('No projects are currently assigned');

    currentSession = {
      ...currentSession!,
      projects: [{ id: 'project-1', name: 'Example API' }]
    };
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Example API');
  });

  it('shows the administration quick link only to administrators', () => {
    expect(
      fixture.nativeElement.querySelector('a[routerlink="/admin"]')
    ).toBeNull();

    administrator = true;
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('a[routerlink="/admin"]')
    ).not.toBeNull();
  });

  it('provides a sign-in link if the session is unavailable', () => {
    currentSession = null;
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Please sign in again.');
    expect(
      fixture.nativeElement.querySelector('a[routerlink="/login"]')
    ).not.toBeNull();
  });
});
