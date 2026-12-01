import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OnboardingRequest } from '../../../core/onboarding/onboarding.models';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './submitted.component.html'
})
export class SubmittedComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly onboarding = inject(OnboardingService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly requestId = this.route.snapshot.paramMap.get('requestId') ?? '';
  request: OnboardingRequest | null = null;
  loading = true;
  loadFailed = false;

  ngOnInit(): void {
    this.onboarding.getRequest(this.requestId).subscribe({
      next: request => {
        this.request = request;
        this.loading = false;
        this.loadFailed = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.loadFailed = true;
        this.cdr.detectChanges();
      }
    });
  }

  reference(request: OnboardingRequest): string {
    return `API-${request.id.replaceAll('-', '').slice(0, 6).toUpperCase()}`;
  }
}
