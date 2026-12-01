import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of } from 'rxjs';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';
import { AuthService } from '../../../core/auth/auth.service';
import { StartRequestComponent } from './start-request.component';

describe('StartRequestComponent', () => {
  let fixture: ComponentFixture<StartRequestComponent>;
  let createDraft: ReturnType<typeof vi.fn>;
  let getDraft: ReturnType<typeof vi.fn>;
  let updateDraft: ReturnType<typeof vi.fn>;
  let requestId: string | null;
  let router: Router;

  beforeEach(async () => {
    requestId = null;
    createDraft = vi.fn(() => of({ id: 'draft-1' }));
    getDraft = vi.fn(() => of({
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
      openApiFormatVersion: null,
      openApiTitle: null,
      openApiApiVersion: null,
      openApiPathCount: null,
      createdAtUtc: '2026-11-30T12:00:00Z',
      updatedAtUtc: '2026-11-30T12:00:00Z'
    }));
    updateDraft = vi.fn(() => of({ id: 'draft-1' }));

    await TestBed.configureTestingModule({
      imports: [StartRequestComponent],
      providers: [
        provideRouter([]),
        {
          provide: OnboardingService,
          useValue: { createDraft, getRequest: getDraft, updateDraft }
        },
        {
          provide: AuthService,
          useValue: {
            session: () => ({
              projects: [
                { id: 'project-1', name: 'EXAMPLE' },
                { id: 'project-2', name: 'BNG' }
              ]
            })
          }
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (name: string) => name === 'requestId' ? requestId : null
              }
            }
          }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(StartRequestComponent);
    fixture.detectChanges();
  });

  it('shows field errors and does not save an incomplete request', () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));
    fixture.detectChanges();

    expect(createDraft).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('There is a problem');
    expect(fixture.nativeElement.querySelector('#apiName-error')).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('#apiName')?.getAttribute('aria-describedby')
    ).toContain('apiName-error');
  });

  it('offers API names only from the signed-in user project list', () => {
    const options = Array.from(
      fixture.nativeElement.querySelectorAll('#apiName option')
    ) as HTMLOptionElement[];

    expect(options.map(option => option.textContent?.trim())).toEqual([
      'Select a project',
      'EXAMPLE',
      'BNG'
    ]);
    expect(options.slice(1).map(option => option.value)).toEqual([
      'EXAMPLE',
      'BNG'
    ]);
  });

  it('sets the API name from the selected project', () => {
    const select = fixture.nativeElement.querySelector('#apiName') as HTMLSelectElement;
    select.value = 'BNG';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(fixture.componentInstance.form.controls.apiName.value).toBe('BNG');
    expect(fixture.componentInstance.form.controls.apiName.valid).toBe(true);
  });

  it('requires a project selection before saving', () => {
    fixture.componentInstance.form.controls.apiName.setValue('');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));
    fixture.detectChanges();

    expect(createDraft).not.toHaveBeenCalled();
    expect(fixture.componentInstance.validationFailed).toBe(true);
    expect(fixture.nativeElement.querySelector('#apiName-error')?.textContent)
      .toContain('Enter the API name');
  });

  it('saves a valid request and continues to the OpenAPI upload page', () => {
    fixture.componentInstance.form.setValue({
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
      preProductionBackendUrl: 'https://preprod.example.test'
    });

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));

    expect(createDraft).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onboarding',
      'draft-1',
      'openapi'
    ]);
  });

  it('saves a draft and returns to the dashboard', () => {
    fixture.componentInstance.form.setValue({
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
      preProductionBackendUrl: 'https://preprod.example.test'
    });

    const saveLater = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>
    ).find(button =>
      button.textContent?.includes('Save as draft')
    ) as HTMLButtonElement;
    saveLater.click();

    expect(createDraft).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard'], {
      queryParams: { saved: 'true' }
    });
  });

  it('loads a saved draft into the onboarding form and updates it before continuing', () => {
      requestId = 'draft-1';
      fixture.destroy();
      fixture = TestBed.createComponent(StartRequestComponent);
      fixture.detectChanges();

      expect(getDraft).toHaveBeenCalledWith('draft-1');
      expect((fixture.nativeElement.querySelector('#apiName') as HTMLSelectElement).value)
        .toBe('EXAMPLE');
      expect(fixture.componentInstance.form.getRawValue()).toEqual({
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
        preProductionBackendUrl: 'https://preprod.example.test'
      });

      fixture.componentInstance.saveAndContinue();

      expect(updateDraft).toHaveBeenCalledWith(
        'draft-1',
        fixture.componentInstance.form.getRawValue()
      );
      expect(createDraft).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([
        '/onboarding',
        'draft-1',
        'openapi'
      ]);
  });
});
