import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';
import { OnboardingRequest } from '../../../core/onboarding/onboarding.models';
import { AuthService } from '../../../core/auth/auth.service';
import { ProjectItem } from '../../../core/auth/auth.models';

type OnboardingField =
  | 'apiName'
  | 'apiDisplayName'
  | 'apiVersion'
  | 'baseBackendUrl'
  | 'backendScopeIdKeyName'
  | 'frontendClientIdKeyName'
  | 'tenantId'
  | 'rateLimitCalls'
  | 'rateLimitPeriodSeconds'
  | 'developmentBackendUrl'
  | 'testBackendUrl'
  | 'preProductionBackendUrl';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './start-request.component.html',
  styleUrl: './start-request.component.css'
})
export class StartRequestComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly onboarding = inject(OnboardingService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly auth = inject(AuthService);
  readonly requestId = this.route.snapshot.paramMap.get('requestId');
  readonly projects: ProjectItem[] = this.auth.session()?.projects ?? [];

  saving = false;
  loadingDraft = false;
  draftLoadFailed = false;
  validationFailed = false;
  requestFailed = false;

  readonly form = this.formBuilder.nonNullable.group({
    apiName: ['', [Validators.required, Validators.maxLength(100)]],
    apiDisplayName: ['', [Validators.required, Validators.maxLength(200)]],
    apiVersion: ['', [
      Validators.required,
      Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9._-]*$/),
      Validators.maxLength(50)
    ]],
    baseBackendUrl: ['', [
      Validators.required,
      Validators.pattern(/^https:\/\/\S+$/i),
      Validators.maxLength(2048)
    ]],
    backendScopeIdKeyName: ['', [Validators.required, Validators.maxLength(200)]],
    frontendClientIdKeyName: ['', [Validators.required, Validators.maxLength(200)]],
    tenantId: ['', [Validators.required, Validators.maxLength(100)]],
    rateLimitCalls: [120, [Validators.required, Validators.min(1), Validators.max(2147483647)]],
    rateLimitPeriodSeconds: [60, [Validators.required, Validators.min(1), Validators.max(2147483647)]],
    developmentBackendUrl: ['', [
      Validators.required,
      Validators.pattern(/^https:\/\/\S+$/i),
      Validators.maxLength(2048)
    ]],
    testBackendUrl: ['', [
      Validators.required,
      Validators.pattern(/^https:\/\/\S+$/i),
      Validators.maxLength(2048)
    ]],
    preProductionBackendUrl: ['', [
      Validators.required,
      Validators.pattern(/^https:\/\/\S+$/i),
      Validators.maxLength(2048)
    ]]
  });

  ngOnInit(): void {
    if (!this.requestId) {
      return;
    }

    this.loadingDraft = true;
    this.onboarding.getRequest(this.requestId).subscribe({
      next: request => {
        this.populateForm(request);
        this.loadingDraft = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingDraft = false;
        this.draftLoadFailed = true;
        this.cdr.detectChanges();
      }
    });
  }

  saveAndContinue(): void {
    this.saveDraft(true);
  }

  saveAndReturnLater(): void {
    this.saveDraft(false);
  }

  selectProject(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) {
      return;
    }

    this.form.controls.apiName.setValue(target.value);
    this.form.controls.apiName.markAsDirty();
  }

  fieldError(field: OnboardingField, label: string): string | null {
    const control = this.form.controls[field];
    if (!control.invalid || (!control.touched && !this.validationFailed)) {
      return null;
    }

    if (control.hasError('required')) {
      return `Enter ${label}`;
    }
    if (control.hasError('pattern')) {
      return field.toString().toLowerCase().includes('url')
        ? 'Enter a valid HTTPS URL'
        : 'Enter a version using letters, numbers, full stops or hyphens';
    }
    if (control.hasError('min')) {
      return 'Enter a whole number greater than 0';
    }
    return `Check ${label}`;
  }

  get invalidFields(): { id: string; message: string }[] {
    const fields: {
      field: OnboardingField;
      id: string;
      label: string;
    }[] = [
      { field: 'apiName', id: 'apiName', label: 'the API name' },
      { field: 'apiDisplayName', id: 'apiDisplayName', label: 'the API display name' },
      { field: 'apiVersion', id: 'apiVersion', label: 'the API version' },
      { field: 'baseBackendUrl', id: 'baseBackendUrl', label: 'the base backend URL' },
      { field: 'backendScopeIdKeyName', id: 'backendScopeIdKeyName', label: 'the backend scope ID key name' },
      { field: 'frontendClientIdKeyName', id: 'frontendClientIdKeyName', label: 'the frontend client ID key name' },
      { field: 'tenantId', id: 'tenantId', label: 'the tenant ID' },
      { field: 'rateLimitCalls', id: 'rateLimitCalls', label: 'the number of calls allowed' },
      { field: 'rateLimitPeriodSeconds', id: 'rateLimitPeriodSeconds', label: 'the rate-limit period' },
      { field: 'developmentBackendUrl', id: 'developmentBackendUrl', label: 'the development backend URL' },
      { field: 'testBackendUrl', id: 'testBackendUrl', label: 'the test backend URL' },
      { field: 'preProductionBackendUrl', id: 'preProductionBackendUrl', label: 'the pre-production backend URL' }
    ];

    return fields.flatMap(({ field, id, label }) => {
      const message = this.fieldError(field, label);
      return message ? [{ id, message }] : [];
    });
  }

  private saveDraft(continueToUpload: boolean): void {
    const selectedProject = this.projects.find(
      project => project.name === this.form.controls.apiName.value
    );
    if (!selectedProject) {
      this.form.controls.apiName.setValue('');
    }

    this.form.markAllAsTouched();
    this.validationFailed = this.form.invalid;
    this.requestFailed = false;

    if (this.form.invalid || this.saving) {
      return;
    }

    this.saving = true;
    const saveRequest = this.requestId
      ? this.onboarding.updateDraft(this.requestId, this.form.getRawValue())
      : this.onboarding.createDraft(this.form.getRawValue());

    saveRequest.subscribe({
      next: request => {
        this.saving = false;
        if (continueToUpload) {
          void this.router.navigate(['/onboarding', request.id, 'openapi']);
        } else {
          void this.router.navigate(['/dashboard'], {
            queryParams: { saved: 'true' }
          });
        }
        this.cdr.detectChanges();
      },
      error: error => {
        this.saving = false;
        this.requestFailed = true;
        this.requestErrorMessage = this.getSaveErrorMessage(error);
        this.cdr.detectChanges();
      }
    });
  }

  requestErrorMessage = 'Try again. Your information is still on this page.';

  private populateForm(request: OnboardingRequest): void {
    const selectedProject = this.projects.find(
      project => project.name.trim().toLowerCase() === request.apiName.trim().toLowerCase()
    );

    this.form.setValue({
      apiName: selectedProject?.name ?? '',
      apiDisplayName: request.apiDisplayName,
      apiVersion: request.apiVersion,
      baseBackendUrl: request.baseBackendUrl,
      backendScopeIdKeyName: request.backendScopeIdKeyName,
      frontendClientIdKeyName: request.frontendClientIdKeyName,
      tenantId: request.tenantId,
      rateLimitCalls: request.rateLimitCalls,
      rateLimitPeriodSeconds: request.rateLimitPeriodSeconds,
      developmentBackendUrl: request.developmentBackendUrl,
      testBackendUrl: request.testBackendUrl,
      preProductionBackendUrl: request.preProductionBackendUrl
    });
  }

  private getSaveErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const detail = error.error?.detail;
      if (typeof detail === 'string') {
        return detail;
      }

      const title = error.error?.title;
      if (typeof title === 'string') {
        return title;
      }

      if (error.status === 403) {
        return 'You no longer have access to the selected project. Select a project you can access and try again.';
      }
    }

    return 'Try again. Your information is still on this page.';
  }
}
