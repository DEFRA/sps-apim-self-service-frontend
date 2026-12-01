import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { of } from 'rxjs';
import { CsrfService } from '../auth/csrf.service';
import { OnboardingService } from './onboarding.service';

describe('OnboardingService', () => {
  let service: OnboardingService;
  let http: HttpTestingController;

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
  });

  it('creates a draft after refreshing the CSRF token', () => {
    const request = { apiName: 'EXAMPLE' } as never;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CsrfService, useValue: { refresh: () => of(undefined) } }
      ]
    });
    service = TestBed.inject(OnboardingService);
    http = TestBed.inject(HttpTestingController);

    service.createDraft(request).subscribe();

    const pending = http.expectOne('/api/onboarding-requests');
    expect(pending.request.method).toBe('POST');
    expect(pending.request.body).toBe(request);
    pending.flush({});
  });

  it('updates, reads, and submits drafts using encoded request IDs', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CsrfService, useValue: { refresh: () => of(undefined) } }
      ]
    });
    service = TestBed.inject(OnboardingService);
    http = TestBed.inject(HttpTestingController);

    service.updateDraft('draft/one', {} as never).subscribe();
    const update = http.expectOne('/api/onboarding-requests/draft%2Fone');
    expect(update.request.method).toBe('PUT');
    update.flush({});

    service.getRequests().subscribe();
    const list = http.expectOne('/api/onboarding-requests');
    expect(list.request.method).toBe('GET');
    list.flush([]);

    service.getRequest('draft/one').subscribe();
    const detail = http.expectOne('/api/onboarding-requests/draft%2Fone');
    expect(detail.request.method).toBe('GET');
    detail.flush({});

    service.submitRequest('draft/one').subscribe();
    const submit = http.expectOne('/api/onboarding-requests/draft%2Fone/submit');
    expect(submit.request.method).toBe('POST');
    expect(submit.request.body).toBeNull();
    submit.flush({});
  });

  it('uploads the OpenAPI file as multipart form data', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CsrfService, useValue: { refresh: () => of(undefined) } }
      ]
    });
    service = TestBed.inject(OnboardingService);
    http = TestBed.inject(HttpTestingController);
    const file = new File(['{}'], 'openapi.json', { type: 'application/json' });

    service.uploadOpenApi('draft/one', file).subscribe();

    const pending = http.expectOne('/api/onboarding-requests/draft%2Fone/openapi');
    expect(pending.request.method).toBe('POST');
    expect(pending.request.body).toBeInstanceOf(FormData);
    const uploadedFile = (pending.request.body as FormData).get('file') as File;
    expect(uploadedFile.name).toBe(file.name);
    expect(uploadedFile.size).toBe(file.size);
    pending.flush({});
  });
});
