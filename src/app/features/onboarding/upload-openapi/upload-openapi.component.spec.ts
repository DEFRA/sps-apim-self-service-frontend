import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError, TimeoutError } from 'rxjs';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';
import { UploadOpenApiComponent } from './upload-openapi.component';

describe('UploadOpenApiComponent', () => {
  let fixture: ComponentFixture<UploadOpenApiComponent>;
  let getRequest: ReturnType<typeof vi.fn>;
  let uploadOpenApi: ReturnType<typeof vi.fn>;
  let router: Router;

  beforeEach(async () => {
    getRequest = vi.fn(() => of({
      id: 'draft-1',
      apiName: 'EXAMPLE',
      apiDisplayName: 'Example API',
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
      openApiFileName: null,
      openApiFileSize: null,
      openApiFormatVersion: null,
      openApiTitle: null,
      openApiApiVersion: null,
      openApiPathCount: null,
      createdAtUtc: '2026-11-30T12:00:00Z',
      updatedAtUtc: '2026-11-30T12:00:00Z'
    }));
    uploadOpenApi = vi.fn(() => of({
      fileName: 'openapi.json',
      fileSize: 50,
      formatVersion: '3.0.0',
      title: 'Example API',
      apiVersion: 'v1.0',
      pathCount: 1
    }));

    await TestBed.configureTestingModule({
      imports: [UploadOpenApiComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ requestId: 'draft-1' }) } }
        },
        {
          provide: OnboardingService,
          useValue: { getRequest, uploadOpenApi }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UploadOpenApiComponent);
    fixture.detectChanges();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('loads the draft details', () => {
    expect(getRequest).toHaveBeenCalledWith('draft-1');
    expect(fixture.nativeElement.textContent).toContain(
      'New API onboarding request: Example API'
    );
  });

  it('shows a useful error and retry action when loading the draft fails', () => {
    getRequest.mockReturnValueOnce(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    fixture = TestBed.createComponent(UploadOpenApiComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.componentInstance.loadFailed).toBe(true);
    expect(fixture.nativeElement.textContent).toContain(
      'The service could not load this draft.'
    );
    expect(fixture.nativeElement.querySelector('button')?.textContent).toContain(
      'Try again'
    );

    fixture.nativeElement.querySelector('button').click();
    expect(fixture.componentInstance.loadFailed).toBe(false);
    expect(getRequest).toHaveBeenCalledTimes(3);
  });

  it('requires a supported file before uploading', async () => {
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    expect(uploadOpenApi).not.toHaveBeenCalled();
    expect(fixture.componentInstance.validationError).toBe(
      'Select an OpenAPI specification.'
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Select an OpenAPI specification.'
    );
  });

  it('uploads the selected specification and shows validation results', async () => {
    const file = new File(['{"openapi":"3.0.0"}'], 'openapi.json', {
      type: 'application/json'
    });
    const fileInput = fixture.nativeElement.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    Object.defineProperty(fileInput, 'files', { value: [file] });
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));

    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    expect(uploadOpenApi).toHaveBeenCalledWith('draft-1', file);
    expect(fixture.componentInstance.validation?.formatVersion).toBe('3.0.0');
    expect(fixture.componentInstance.request?.openApiFileName).toBe('openapi.json');
    expect(router.navigate).toHaveBeenCalledWith([
      '/onboarding',
      'draft-1',
      'check-answers'
    ]);
  });

  it('rejects unsupported extensions and files larger than five megabytes', () => {
    fixture.componentInstance.selectedFile = new File(['text'], 'openapi.txt');
    fixture.nativeElement.querySelector('button').click();
    expect(fixture.componentInstance.validationError).toBe(
      'Choose a JSON, YAML or YML file.'
    );

    fixture.componentInstance.selectedFile = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      'openapi.json'
    );
    fixture.nativeElement.querySelector('button').click();
    expect(fixture.componentInstance.validationError).toBe(
      'The file must be 5 MB or smaller.'
    );
    expect(uploadOpenApi).not.toHaveBeenCalled();
  });

  it('shows backend validation errors and a general message for other failures', () => {
    const file = new File(['{}'], 'openapi.json');
    fixture.componentInstance.selectedFile = file;
    uploadOpenApi.mockReturnValueOnce(throwError(() => new HttpErrorResponse({
      status: 400,
      error: { detail: 'The OpenAPI document is invalid.' }
    })));
    fixture.componentInstance.uploadAndValidate();
    expect(fixture.componentInstance.validationError).toBe(
      'The OpenAPI document is invalid.'
    );

    uploadOpenApi.mockReturnValueOnce(throwError(() => new Error('Unavailable')));
    fixture.componentInstance.uploadAndValidate();
    expect(fixture.componentInstance.validationError).toBe(
      'We could not upload and validate the file. Try again.'
    );
  });

  it('provides specific messages for missing drafts and request timeouts', () => {
    getRequest.mockReturnValueOnce(throwError(() =>
      new HttpErrorResponse({ status: 404 })
    ));
    fixture.destroy();
    fixture = TestBed.createComponent(UploadOpenApiComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loadErrorMessage).toContain(
      'We could not find this draft'
    );

    getRequest.mockReturnValueOnce(throwError(() => new TimeoutError()));
    fixture.destroy();
    fixture = TestBed.createComponent(UploadOpenApiComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loadErrorMessage).toContain(
      'The service took too long to respond'
    );
  });
});
