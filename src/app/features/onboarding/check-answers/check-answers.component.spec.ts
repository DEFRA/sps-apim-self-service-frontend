import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';
import { CheckAnswersComponent } from './check-answers.component';

describe('CheckAnswersComponent', () => {
  let fixture: ComponentFixture<CheckAnswersComponent>;
  let getRequest: ReturnType<typeof vi.fn>;
  let submitRequest: ReturnType<typeof vi.fn>;
  let router: Router;

  beforeEach(async () => {
    getRequest = vi.fn(() => of({
      id: 'draft-1',
      apiName: 'BNG',
      apiDisplayName: 'BNG API',
      apiVersion: 'v1.0',
      baseBackendUrl: 'https://api.example.test',
      backendScopeIdKeyName: 'backend-scope',
      frontendClientIdKeyName: 'frontend-client',
      tenantId: 'tenant-1',
      rateLimitCalls: 120,
      rateLimitPeriodSeconds: 60,
      developmentBackendUrl: 'https://dev.example.test',
      testBackendUrl: 'https://test.example.test',
      preProductionBackendUrl: 'https://preprod.example.test',
      status: 'Draft',
      openApiFileName: 'openapi.yaml',
      openApiFileSize: 1024,
      openApiFormatVersion: '3.0.1',
      openApiTitle: 'BNG API',
      openApiApiVersion: 'v1.0',
      openApiPathCount: 2,
      createdAtUtc: '2026-11-30T12:00:00Z',
      updatedAtUtc: '2026-11-30T12:00:00Z'
    }));
    submitRequest = vi.fn(() => of({ id: 'draft-1' }));

    await TestBed.configureTestingModule({
      imports: [CheckAnswersComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ requestId: 'draft-1' })
            }
          }
        },
        {
          provide: OnboardingService,
          useValue: { getRequest, submitRequest }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CheckAnswersComponent);
    fixture.detectChanges();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('shows saved configuration and OpenAPI details for review', () => {
    expect(fixture.nativeElement.textContent).toContain('Check your answers before submitting');
    expect(fixture.nativeElement.textContent).toContain('BNG API');
    expect(fixture.nativeElement.textContent).toContain('openapi.yaml');
    expect(fixture.nativeElement.textContent).toContain('1 KB');
    expect(fixture.nativeElement.querySelectorAll('.govuk-summary-list').length).toBeGreaterThan(1);
  });

  it('submits the request before navigating to the submission summary', () => {
    fixture.nativeElement.querySelector('.govuk-button').click();

    expect(submitRequest).toHaveBeenCalledWith('draft-1');
    expect(router.navigate).toHaveBeenCalledWith([
      '/onboarding',
      'draft-1',
      'submitted'
    ]);
  });

  it('requires an OpenAPI file before allowing the review step', () => {
    getRequest.mockReturnValueOnce(of({
      id: 'draft-1',
      status: 'Draft',
      openApiFileName: null
    }));

    fixture = TestBed.createComponent(CheckAnswersComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Upload and validate an OpenAPI specification before checking your answers.'
    );
    expect(fixture.nativeElement.querySelector('a.govuk-button')?.textContent)
      .toContain('Upload OpenAPI specification');
  });

  it('shows a retry option when loading a request fails', () => {
    getRequest.mockReturnValueOnce(throwError(() => new Error('Unavailable')));
    getRequest.mockClear();
    fixture.destroy();
    fixture = TestBed.createComponent(CheckAnswersComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(
      'We could not load your answers'
    );

    fixture.nativeElement.querySelector('button').click();
    expect(getRequest).toHaveBeenCalledTimes(2);
  });

  it('shows backend detail and allows another submission attempt', () => {
    submitRequest.mockReturnValueOnce(throwError(() => new HttpErrorResponse({
      status: 400,
      error: { detail: 'The OpenAPI document is no longer valid.' }
    })));

    fixture.nativeElement.querySelector('.govuk-button').click();
    fixture.detectChanges();

    expect(fixture.componentInstance.submitting).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(
      'The OpenAPI document is no longer valid.'
    );

    fixture.componentInstance.submit();
    expect(submitRequest).toHaveBeenCalledTimes(2);
  });

  it('uses the backend title when no detail is provided', () => {
    submitRequest.mockReturnValueOnce(throwError(() => new HttpErrorResponse({
      status: 400,
      error: { title: 'Submission needs attention.' }
    })));

    fixture.componentInstance.submit();

    expect(fixture.componentInstance.submitError).toBe(
      'Submission needs attention.'
    );
  });

  it('uses a general message for a non-HTTP submission error', () => {
    submitRequest.mockReturnValueOnce(
      throwError(() => new Error('Unavailable'))
    );

    fixture.componentInstance.submit();

    expect(fixture.componentInstance.submitError).toBe(
      'We could not submit your request. Try again.'
    );
  });

  it('does not submit when the draft is missing or already submitting', () => {
    fixture.componentInstance.request = null;
    fixture.componentInstance.submit();
    expect(submitRequest).not.toHaveBeenCalled();

    fixture.componentInstance.request = { id: 'draft-1' } as never;
    fixture.componentInstance.submitting = true;
    fixture.componentInstance.submit();
    expect(submitRequest).not.toHaveBeenCalled();
  });
});
