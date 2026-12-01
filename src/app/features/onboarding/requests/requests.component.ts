import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { TimeoutError } from 'rxjs';
import { OnboardingRequest } from '../../../core/onboarding/onboarding.models';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';

type RequestFilter = 'All' | 'Draft' | 'Action required' | 'In progress' | 'Completed';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './requests.component.html',
  styleUrl: './requests.component.css'
})
export class RequestsComponent implements OnInit {
  private readonly onboarding = inject(OnboardingService);
  private readonly cdr = inject(ChangeDetectorRef);

  requests: OnboardingRequest[] = [];
  loading = true;
  loadFailed = false;
  loadErrorMessage: string | null = null;
  activeFilter: RequestFilter = 'All';

  readonly summaryFilters: Exclude<RequestFilter, 'All'>[] = [
    'Draft',
    'Action required',
    'In progress',
    'Completed'
  ];
  readonly filters: RequestFilter[] = ['All', ...this.summaryFilters];

  get filteredRequests(): OnboardingRequest[] {
    if (this.activeFilter === 'All') {
      return this.requests;
    }

    return this.requests.filter(request =>
      this.getRequestCategory(request.status) === this.activeFilter
    );
  }

  countFor(filter: Exclude<RequestFilter, 'All'>): number {
    return this.requests.filter(request =>
      this.getRequestCategory(request.status) === filter
    ).length;
  }

  setFilter(filter: RequestFilter): void {
    this.activeFilter = filter;
  }

  requestReference(request: OnboardingRequest): string {
    return `REQ-${request.id.replaceAll('-', '').slice(0, 6).toUpperCase()}`;
  }

  statusLabel(status: string): string {
    if (status.trim().toLowerCase() === 'submitted') {
      return 'Submitted';
    }

    const category = this.getRequestCategory(status);
    if (category !== 'Other') {
      return category;
    }

    return status;
  }

  statusClass(status: string): string {
    switch (this.getRequestCategory(status)) {
      case 'Draft':
        return 'requests__status--draft';
      case 'Action required':
        return 'requests__status--action';
      case 'In progress':
        return 'requests__status--progress';
      case 'Completed':
        return 'requests__status--complete';
      default:
        return 'requests__status--other';
    }
  }

  ngOnInit(): void {
    this.loadRequests();
  }

  retryLoad(): void {
    this.loadRequests();
  }

  private loadRequests(): void {
    this.loading = true;
    this.loadFailed = false;
    this.loadErrorMessage = null;

    this.onboarding.getRequests().subscribe({
      next: drafts => {
        this.requests = drafts;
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

  private getRequestCategory(status: string): Exclude<RequestFilter, 'All'> | 'Other' {
    const normalizedStatus = status.trim().toLowerCase();
    if (normalizedStatus === 'draft') {
      return 'Draft';
    }
    if (normalizedStatus === 'action required') {
      return 'Action required';
    }
    if (
      normalizedStatus === 'in progress' ||
      normalizedStatus === 'awaiting approval' ||
      normalizedStatus === 'submitted' ||
      normalizedStatus === 'deployment in progress'
    ) {
      return 'In progress';
    }
    if (normalizedStatus === 'completed') {
      return 'Completed';
    }
    return 'Other';
  }

  private getLoadErrorMessage(error: unknown): string {
    if (error instanceof TimeoutError) {
      return 'The service took too long to respond. Try again. If the problem continues, contact Platform Engineering.';
    }

    if (error instanceof HttpErrorResponse) {
      if (error.status === 404 || error.status >= 500) {
        return 'The service could not load your requests. If this is the first time using onboarding, the AddOnboardingRequests database migration may need to be applied. Otherwise, try again or contact Platform Engineering.';
      }

      if (error.status === 401 || error.status === 403) {
        return 'Your sign-in may have expired or you may not have permission to view these requests. Sign in again and retry.';
      }
    }

    return 'We could not load your requests. Check your connection and try again.';
  }
}
