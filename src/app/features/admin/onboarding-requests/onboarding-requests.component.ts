import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminOnboardingRequestSummary } from '../../../core/account/account.models';
import { AccountService } from '../../../core/account/account.service';

type RequestFilter = 'All' | 'Draft' | 'Action required' | 'In progress' | 'Completed';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './onboarding-requests.component.html',
  styleUrl: './onboarding-requests.component.css'
})
export class AdminOnboardingRequestsComponent implements OnInit {
  private readonly accountService = inject(AccountService);
  private readonly cdr = inject(ChangeDetectorRef);

  requests: AdminOnboardingRequestSummary[] = [];
  loading = true;
  loadFailed = false;
  activeFilter: RequestFilter = 'All';

  readonly summaryFilters: Exclude<RequestFilter, 'All'>[] = [
    'Draft',
    'Action required',
    'In progress',
    'Completed'
  ];
  readonly filters: RequestFilter[] = ['All', ...this.summaryFilters];

  get filteredRequests(): AdminOnboardingRequestSummary[] {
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

  requestReference(request: AdminOnboardingRequestSummary): string {
    return `REQ-${request.id.replaceAll('-', '').slice(0, 6).toUpperCase()}`;
  }

  statusLabel(status: string): string {
    if (status.trim().toLowerCase() === 'submitted') {
      return 'Submitted';
    }

    const category = this.getRequestCategory(status);
    return category === 'Other' ? status : category;
  }

  statusClass(status: string): string {
    switch (this.getRequestCategory(status)) {
      case 'Draft':
        return 'admin-onboarding-requests__status--draft';
      case 'Action required':
        return 'admin-onboarding-requests__status--action';
      case 'In progress':
        return 'admin-onboarding-requests__status--progress';
      case 'Completed':
        return 'admin-onboarding-requests__status--complete';
      default:
        return 'admin-onboarding-requests__status--other';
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

    this.accountService.getAdminOnboardingRequests().subscribe({
      next: requests => {
        this.requests = requests;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.loadFailed = true;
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
}
