import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NEVER, of, throwError, TimeoutError } from 'rxjs';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';
import { RequestsComponent } from './requests.component';

describe('RequestsComponent', () => {
  let fixture: ComponentFixture<RequestsComponent>;
  let getRequests: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    getRequests = vi.fn(() => of([]));
    await TestBed.configureTestingModule({
      imports: [RequestsComponent],
      providers: [
        provideRouter([]),
        {
          provide: OnboardingService,
          useValue: { getRequests }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RequestsComponent);
    fixture.detectChanges();
  });

  it('shows the empty state using the returning request panel style', () => {
    expect(fixture.nativeElement.textContent).toContain(
      'Returning to an existing request?'
    );
    expect(
      fixture.nativeElement.querySelector('.requests__action-panel')
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('a[href="/onboarding/new"]')
    ).not.toBeNull();
  });

  it('renders the summary and filters while requests are loading', () => {
    getRequests.mockReturnValue(NEVER);

    fixture = TestBed.createComponent(RequestsComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Request summary');
    expect(fixture.nativeElement.textContent).toContain('Filter requests');
    expect(fixture.nativeElement.textContent).toContain('All requests');
    expect(fixture.nativeElement.textContent).toContain('Loading your requests');
    expect(
      fixture.nativeElement.querySelectorAll('.requests__summary-card')
    ).toHaveLength(4);
    expect(
      fixture.nativeElement.querySelectorAll('.requests__filter:disabled')
    ).toHaveLength(5);
  });

  it('shows saved requests and links to continue each draft', () => {
    getRequests.mockReturnValue(of([{
      id: '12345678-1234-1234-1234-123456789012',
      apiName: 'EXAMPLE',
      apiDisplayName: 'Example API',
      apiVersion: 'v1.0',
      status: 'Draft',
      openApiFileName: null,
      openApiFormatVersion: null,
      openApiTitle: null,
      openApiApiVersion: null,
      openApiPathCount: null,
      createdAtUtc: '2026-11-30T12:00:00Z',
      updatedAtUtc: '2026-11-30T12:00:00Z'
    }]));

    fixture = TestBed.createComponent(RequestsComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Example API');
    expect(fixture.nativeElement.textContent).toContain('v1.0');
    expect(fixture.nativeElement.textContent).toContain('REQ-123456');
    expect(
      fixture.nativeElement.querySelector(
        'a[href="/onboarding/12345678-1234-1234-1234-123456789012/edit"]'
      )
    ).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Showing 1 request.');
    expect(fixture.nativeElement.textContent).toContain('Request summary');
    expect(fixture.nativeElement.textContent).toContain('Filter requests');
  });

  it('counts requests by status and filters the request table', () => {
    const request = {
      id: 'draft-1',
      apiName: 'EXAMPLE',
      apiDisplayName: 'Example API',
      apiVersion: 'v1.0',
      status: 'Draft',
      openApiFileName: null,
      openApiFormatVersion: null,
      openApiTitle: null,
      openApiApiVersion: null,
      openApiPathCount: null,
      createdAtUtc: '2026-11-30T12:00:00Z',
      updatedAtUtc: '2026-11-30T12:00:00Z'
    };
    getRequests.mockReturnValue(of([
      request,
      { ...request, id: 'request-2', status: 'Action required', apiDisplayName: 'Action API' },
      { ...request, id: 'request-3', status: 'Deployment in progress', apiDisplayName: 'Progress API' },
      { ...request, id: 'request-4', status: 'Completed', apiDisplayName: 'Completed API' }
    ]));

    fixture = TestBed.createComponent(RequestsComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Showing 4 requests.');
    expect(fixture.nativeElement.textContent).toContain('Action required');
    expect(fixture.nativeElement.textContent).toContain('In progress');
    expect(fixture.nativeElement.textContent).toContain('Completed');

    const actionFilter = fixture.nativeElement.querySelectorAll('button')[2] as HTMLButtonElement;
    actionFilter.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Showing 1 request.');
    expect(fixture.nativeElement.textContent).toContain('Action API');
    expect(fixture.nativeElement.textContent).not.toContain('Example API');
  });

  it('explains a server failure and allows retrying', () => {
    getRequests.mockReturnValueOnce(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    fixture = TestBed.createComponent(RequestsComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(
      'AddOnboardingRequests database migration may need to be applied'
    );
    expect(
      fixture.nativeElement.querySelector('.govuk-button-group button')?.textContent
    ).toContain('Try again');
  });

  it('shows a timeout message and allows retrying', () => {
    getRequests.mockReturnValueOnce(
      throwError(() => new TimeoutError())
    );

    fixture = TestBed.createComponent(RequestsComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'The service took too long to respond.'
    );
    expect(fixture.nativeElement.textContent).toContain('Request summary');
  });
});
