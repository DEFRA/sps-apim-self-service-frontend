import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import { OnboardingRequest, OpenApiValidation } from '../../../core/onboarding/onboarding.models';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './upload-openapi.component.html',
  styleUrl: './upload-openapi.component.css'
})
export class UploadOpenApiComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly onboarding = inject(OnboardingService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly requestId = this.route.snapshot.paramMap.get('requestId') ?? '';
  request: OnboardingRequest | null = null;
  selectedFile: File | null = null;
  validation: OpenApiValidation | null = null;
  loading = true;
  uploading = false;
  loadFailed = false;
  loadErrorMessage: string | null = null;
  validationError: string | null = null;

  ngOnInit(): void {
    this.loadDraft();
  }

  retryLoad(): void {
    this.loadDraft();
  }

  private loadDraft(): void {
    this.loading = true;
    this.loadFailed = false;
    this.loadErrorMessage = null;

    this.onboarding.getRequest(this.requestId).subscribe({
      next: request => {
        this.request = request;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.loading = false;
        this.loadFailed = true;
        this.loadErrorMessage = this.getLoadErrorMessage(error);
        this.cdr.detectChanges();
      }
    });
  }

  selectFile(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    this.selectedFile = input.files?.[0] ?? null;
    this.validation = null;
    this.validationError = null;
  }

  uploadAndValidate(): void {
    this.validationError = null;
    this.validation = null;

    if (!this.selectedFile) {
      this.validationError = 'Select an OpenAPI specification.';
      return;
    }

    const extension = this.selectedFile.name.split('.').pop()?.toLowerCase();
    if (!['json', 'yaml', 'yml'].includes(extension ?? '')) {
      this.validationError = 'Choose a JSON, YAML or YML file.';
      return;
    }

    if (this.selectedFile.size > 5 * 1024 * 1024) {
      this.validationError = 'The file must be 5 MB or smaller.';
      return;
    }

    this.uploading = true;
    this.onboarding.uploadOpenApi(this.requestId, this.selectedFile).subscribe({
      next: validation => {
        this.validation = validation;
        this.uploading = false;
        if (this.request) {
          this.request = {
            ...this.request,
            openApiFileName: validation.fileName,
            openApiFormatVersion: validation.formatVersion,
            openApiTitle: validation.title,
            openApiApiVersion: validation.apiVersion,
            openApiPathCount: validation.pathCount
          };
        }
        this.cdr.detectChanges();
        this.goToCheckAnswers();
      },
      error: error => {
        this.uploading = false;
        this.validationError = this.getErrorMessage(error);
        this.cdr.detectChanges();
      }
    });
  }

  goToCheckAnswers(): void {
    void this.router.navigate(['/onboarding', this.requestId, 'check-answers']);
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const detail = error.error?.detail;
      if (typeof detail === 'string') {
        return detail;
      }
      const title = error.error?.title;
      if (typeof title === 'string') {
        return title;
      }
    }
    return 'We could not upload and validate the file. Try again.';
  }

  private getLoadErrorMessage(error: unknown): string {
    if (error instanceof TimeoutError) {
      return 'The service took too long to respond. Try again. If the problem continues, contact Platform Engineering.';
    }

    if (error instanceof HttpErrorResponse) {
      if (error.status === 404) {
        return 'We could not find this draft. It may have been deleted, or you may not have permission to view it.';
      }

      if (error.status >= 500) {
        return 'The service could not load this draft. If this is the first time using onboarding, the AddOnboardingRequests database migration may need to be applied. Otherwise, try again or contact Platform Engineering.';
      }
    }

    return 'We could not load this draft. Check your connection and try again.';
  }
}
