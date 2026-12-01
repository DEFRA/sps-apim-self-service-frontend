import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountService } from '../../../core/account/account.service';
import { AccessRequestsComponent } from './access-requests.component';

const requestDetails = {
  id: 'request-1',
  firstName: 'Alex',
  lastName: 'Taylor',
  email: 'alex@example.gov.uk',
  requestType: 'Onboard a new API',
  reason: 'I need access to onboard an API.',
  submittedAtUtc: '2026-09-15T00:00:00Z',
  status: 'AwaitingReview'
};

describe('AccessRequestsComponent', () => {
  let fixture: ComponentFixture<AccessRequestsComponent>;
  const accountService = {
    getAccessRequests: vi.fn(),
    getAccessRequest: vi.fn(),
    getProjects: vi.fn(),
    recordAccessRequestDecision: vi.fn(),
    sendAccessDecisionEmail: vi.fn()
  };
  const route = {
    snapshot: {
      paramMap: {
        get: vi.fn().mockReturnValue(null)
      }
    }
  };

  beforeEach(async () => {
    route.snapshot.paramMap.get.mockReturnValue(null);
    accountService.getAccessRequests.mockReturnValue(of([
      requestDetails
    ]));
    accountService.getAccessRequest.mockReset();
    accountService.getProjects.mockReset();
    accountService.recordAccessRequestDecision.mockReset();
    accountService.sendAccessDecisionEmail.mockReset();
    TestBed.configureTestingModule({
      imports: [AccessRequestsComponent],
      providers: [
        provideRouter([]),
        { provide: AccountService, useValue: accountService },
        { provide: ActivatedRoute, useValue: route }
      ]
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(AccessRequestsComponent);
    fixture.detectChanges();
  });

  it('shows the backend detail for a decision error', () => {
    const component = fixture.componentInstance;
    component.request = {
      id: 'request-1',
      firstName: 'Alex',
      lastName: 'Taylor',
      email: 'alex@example.gov.uk',
      requestType: 'Onboard a new API',
      reason: 'I need access.',
      submittedAtUtc: '2026-09-15T00:00:00Z',
      status: 'AwaitingReview'
    };
    component.decisionNote = 'Approved by ICC.';
    accountService.recordAccessRequestDecision.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: {
          detail: 'A portal account already exists for this email address.'
        }
      }))
    );

    component.recordDecision();

    expect(component.errorMessage).toBe(
      'A portal account already exists for this email address.'
    );
  });

  it('lists saved requests with their status and a review link', () => {
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Portal access requests');
    expect(text).toContain('Alex Taylor');
    expect(text).toContain('alex@example.gov.uk');
    expect(text).toContain('Awaiting review');
    expect(
      fixture.nativeElement.querySelector(
        'a[href="/admin/access-requests/request-1"]'
      )
    ).not.toBeNull();
  });

  it('loads access requests from the account service', () => {
    expect(accountService.getAccessRequests).toHaveBeenCalled();
  });

  it('records approval and then sends a decision email', () => {
    const recordDecision = vi.fn(() => of({
      ...requestDetails,
      status: 'Approved'
    }));
    const sendDecisionEmail = vi.fn(() => of(undefined));
    showRequestDetails({
      getProjects: vi.fn(() => of([
        { id: 'project-1', name: 'Water', isActive: true }
      ])),
      recordAccessRequestDecision: recordDecision,
      sendAccessDecisionEmail: sendDecisionEmail
    });

    const role = fixture.nativeElement.querySelector('#assigned-role') as HTMLSelectElement;
    role.value = 'API Maintainer';
    role.dispatchEvent(new Event('change', { bubbles: true }));
    const project = fixture.nativeElement.querySelector('#assigned-project') as HTMLSelectElement;
    project.value = 'project-1';
    project.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.componentInstance.selectedRole = 'API Maintainer';
    fixture.componentInstance.selectedProjectId = 'project-1';
    const note = fixture.nativeElement.querySelector('#decision-note') as HTMLTextAreaElement;
    note.value = 'Approved by ICC.';
    note.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.componentInstance.decisionNote = 'Approved by ICC.';
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));

    expect(recordDecision).toHaveBeenCalledWith(
      'request-1',
      {
        outcome: 'Approved',
        role: 'API Maintainer',
        projectId: 'project-1',
        decisionNote: 'Approved by ICC.'
      }
    );
    expect(sendDecisionEmail).toHaveBeenCalledWith('request-1');
    expect(fixture.componentInstance.request?.status).toBe('Approved');
    expect(fixture.componentInstance.successMessage).toContain('email was sent');
  });

  it('shows an access request review and only active project choices', () => {
    showRequestDetails({
      getAccessRequest: vi.fn(() => of(requestDetails)),
      getProjects: vi.fn(() => of([
        { id: 'active-project', name: 'Active project', isActive: true },
        { id: 'inactive-project', name: 'Inactive project', isActive: false }
      ]))
    });

    expect(fixture.nativeElement.textContent).toContain('Review access request');
    expect(fixture.nativeElement.textContent).toContain('I need access to onboard an API.');
    expect(fixture.nativeElement.querySelector('#outcome-approved')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#assigned-role')).not.toBeNull();
    const projectOptions = Array.from(
      fixture.nativeElement.querySelectorAll('#assigned-project option')
    ) as HTMLOptionElement[];
    expect(projectOptions.map(option => option.textContent?.trim())).toEqual([
      'No project access',
      'Active project'
    ]);
  });

  it('records a rejection without role or project assignment and sends the decision email', () => {
    const recordDecision = vi.fn(() => of({
      ...requestDetails,
      status: 'Rejected'
    }));
    const sendDecisionEmail = vi.fn(() => of(undefined));
    showRequestDetails({
      recordAccessRequestDecision: recordDecision,
      sendAccessDecisionEmail: sendDecisionEmail
    });

    (fixture.nativeElement.querySelector('#outcome-rejected') as HTMLInputElement).click();
    const note = fixture.nativeElement.querySelector('#decision-note') as HTMLTextAreaElement;
    note.value = '  The request is outside the current scope.  ';
    note.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.componentInstance.outcome = 'Rejected';
    fixture.componentInstance.decisionNote = '  The request is outside the current scope.  ';
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));

    expect(recordDecision).toHaveBeenCalledWith('request-1', {
      outcome: 'Rejected',
      role: null,
      projectId: null,
      decisionNote: 'The request is outside the current scope.'
    });
    expect(sendDecisionEmail).toHaveBeenCalledWith('request-1');
    expect(fixture.componentInstance.successMessage).toContain('an email was sent');
  });

  it('requires a decision note and ignores decisions while a save is in progress', () => {
    const recordDecision = vi.fn();
    showRequestDetails({ recordDecision });

    fixture.componentInstance.recordDecision();
    expect(fixture.componentInstance.errorMessage).toBe('Enter a decision note.');
    expect(recordDecision).not.toHaveBeenCalled();

    fixture.componentInstance.decisionNote = 'Reviewed';
    fixture.componentInstance.savingDecision = true;
    fixture.componentInstance.recordDecision();
    expect(recordDecision).not.toHaveBeenCalled();
  });

  it('shows request details without the review form for an already-decided request', () => {
    showRequestDetails({
      getAccessRequest: vi.fn(() => of({
        ...requestDetails,
        status: 'Approved',
        assignedRole: 'API Developer',
        projectName: 'Water',
        decisionNote: 'Approved.',
        decisionEmailSentAtUtc: '2026-09-16T00:00:00Z'
      }))
    });

    expect(fixture.nativeElement.textContent).toContain('Approved');
    expect(fixture.nativeElement.textContent).toContain('API Developer');
    expect(fixture.nativeElement.textContent).toContain('Water');
    expect(fixture.nativeElement.textContent).toContain('Sent');
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });

  it('shows an error when the requested details cannot be loaded', () => {
    showRequestDetails({
      getAccessRequest: vi.fn(() => throwError(() => new Error('offline')))
    });

    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.componentInstance.loadFailed).toBe(true);
    expect(fixture.nativeElement.textContent).toContain(
      'We could not load this access request'
    );
  });

  it('reports a conflict using the reload guidance', () => {
    const recordDecision = vi.fn(() => throwError(() =>
      new HttpErrorResponse({ status: 409 })
    ));
    showRequestDetails({ recordAccessRequestDecision: recordDecision });
    fixture.componentInstance.decisionNote = 'Reviewed.';
    fixture.componentInstance.recordDecision();

    expect(fixture.componentInstance.errorMessage).toContain(
      'already been updated'
    );
    expect(fixture.componentInstance.savingDecision).toBe(false);
  });

  it('allows retrying a failed decision email from the details page', () => {
    const sendDecisionEmail = vi.fn()
      .mockReturnValueOnce(throwError(() => new Error('Unavailable')))
      .mockReturnValueOnce(of(undefined));
    showRequestDetails({
      getAccessRequest: vi.fn(() => of({
        ...requestDetails,
        status: 'Rejected',
        decisionNote: 'Not approved.',
        decisionEmailSentAtUtc: null
      })),
      sendAccessDecisionEmail: sendDecisionEmail
    });

    const retryButton = fixture.nativeElement.querySelector(
      'button.govuk-button'
    ) as HTMLButtonElement;
    expect(retryButton.textContent).toContain('Retry decision email');
    retryButton.click();
    expect(fixture.componentInstance.errorMessage).toContain(
      'email could not be sent'
    );

    retryButton.click();
    expect(sendDecisionEmail).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.successMessage).toContain('an email was sent');
  });

  it('shows an empty message when no access requests are available', () => {
    accountService.getAccessRequests.mockReturnValueOnce(of([]));
    fixture.destroy();
    fixture = TestBed.createComponent(AccessRequestsComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No access requests');
  });

  it('shows a service error when the access request list cannot be loaded', () => {
    accountService.getAccessRequests.mockReturnValueOnce(
      throwError(() => new Error('Unavailable'))
    );
    fixture.destroy();
    fixture = TestBed.createComponent(AccessRequestsComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loadFailed).toBe(true);
    expect(fixture.nativeElement.textContent).toContain(
      'We could not load access requests'
    );
  });

  function showRequestDetails(overrides: Record<string, unknown> = {}) {
    fixture.destroy();
    route.snapshot.paramMap.get.mockReturnValue('request-1');
    Object.assign(accountService, {
      getAccessRequest: vi.fn(() => of(requestDetails)),
      getProjects: vi.fn(() => of([])),
      recordAccessRequestDecision: vi.fn(() => of(requestDetails)),
      sendAccessDecisionEmail: vi.fn(() => of(undefined)),
      ...overrides
    });
    fixture = TestBed.createComponent(AccessRequestsComponent);
    fixture.detectChanges();
  }
});
