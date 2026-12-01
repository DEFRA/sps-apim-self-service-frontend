import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { OnboardingRequest } from '../../../core/onboarding/onboarding.models';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './check-answers.component.html'
})
export class CheckAnswersComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly onboarding = inject(OnboardingService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly requestId = this.route.snapshot.paramMap.get('requestId') ?? '';
  request: OnboardingRequest | null = null;
  loading = true;
  submitting = false;
  loadError: string | null = null;
  submitError: string | null = null;

  ngOnInit(): void {
    this.loadRequest();
  }

  loadRequest(): void {
    this.loading = true;
    this.loadError = null;
    this.onboarding.getRequest(this.requestId).subscribe({
      next: request => {
        this.request = request;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.loadError = 'We could not load your request. Try again or return to your onboarding requests.';
        this.cdr.detectChanges();
      }
    });
  }

  submit(): void {
    if (!this.request || this.submitting) {
      return;
    }

    this.submitting = true;
    this.submitError = null;
    this.onboarding.submitRequest(this.requestId).subscribe({
      next: () => {
        this.submitting = false;
        this.cdr.detectChanges();
        void this.router.navigate(['/onboarding', this.requestId, 'submitted']);
      },
      error: error => {
        this.submitting = false;
        this.submitError = this.getSubmitError(error);
        this.cdr.detectChanges();
      }
    });
  }

  private getSubmitError(error: unknown): string {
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

    return 'We could not submit your request. Try again.';
  }
}
