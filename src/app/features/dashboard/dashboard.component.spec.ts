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
    expect(text).toContain('You have access to 0 projects.');
    expect(text).toContain('Onboard an API');
    expect(text).toContain('Your API onboarding requests');
    expect(text).toContain('Coming soon');
    expect(text).toContain('When request tracking is available');
    expect(text).toContain('This feature is in development and is not available yet.');
    expect(
      fixture.nativeElement.querySelector('.govuk-button--start')
    ).toBeNull();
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
    expect(fixture.nativeElement.textContent).toContain('You have access to 1 project.');
    expect(
      fixture.nativeElement.querySelector(
        'table.govuk-table caption'
      )?.textContent
    ).toContain('Projects assigned to your account');
    expect(
      fixture.nativeElement.querySelectorAll('table.govuk-table tbody tr')
    ).toHaveLength(1);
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
