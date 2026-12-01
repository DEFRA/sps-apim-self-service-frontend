import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountService } from '../../../core/account/account.service';
import { AdminOnboardingRequestsComponent } from './onboarding-requests.component';

describe('AdminOnboardingRequestsComponent', () => {
  let fixture: ComponentFixture<AdminOnboardingRequestsComponent>;
  const accountService = {
    getAdminOnboardingRequests: vi.fn()
  };
  const requests = [
    {
      id: '12345678-1234-1234-1234-123456789012',
      apiDisplayName: 'Flood Reporting API',
      apiVersion: 'v1.0',
      status: 'Draft',
      createdAtUtc: '2026-09-14T00:00:00Z',
      updatedAtUtc: '2026-09-15T00:00:00Z'
    },
    {
      id: 'abcdef12-1234-1234-1234-123456789012',
      apiDisplayName: 'Waste Tracking API',
      apiVersion: 'v2.0',
      status: 'Submitted',
      createdAtUtc: '2026-09-13T00:00:00Z',
      updatedAtUtc: '2026-09-14T00:00:00Z'
    },
    {
      id: 'fedcba98-1234-1234-1234-123456789012',
      apiDisplayName: 'Address Lookup API',
      apiVersion: 'v1.0',
      status: 'Completed',
      createdAtUtc: '2026-09-10T00:00:00Z',
      updatedAtUtc: '2026-09-12T00:00:00Z'
    }
  ];

  beforeEach(async () => {
    accountService.getAdminOnboardingRequests.mockReturnValue(of(requests));
    TestBed.configureTestingModule({
      imports: [AdminOnboardingRequestsComponent],
      providers: [
        provideRouter([]),
        { provide: AccountService, useValue: accountService }
      ]
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(AdminOnboardingRequestsComponent);
    fixture.detectChanges();
  });

  it('loads all requests and shows their status counts', () => {
    const text = fixture.nativeElement.textContent;

    expect(accountService.getAdminOnboardingRequests).toHaveBeenCalled();
    expect(text).toContain('API onboarding requests');
    expect(text).toContain('2');
    expect(text).toContain('1');
    expect(text).toContain('Flood Reporting API');
    expect(text).toContain('Waste Tracking API');
    expect(text).toContain('REQ-123456');
    expect(text).toContain('Submitted');
  });

  it('filters the request table by status category', () => {
    const filterButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>
    ).find(button => button.textContent?.trim() === 'In progress');
    filterButton?.click();
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;

    expect(fixture.componentInstance.activeFilter).toBe('In progress');
    expect(text).toContain('Waste Tracking API');
    expect(text).not.toContain('Flood Reporting API');
    expect(text).not.toContain('Address Lookup API');
  });
});
