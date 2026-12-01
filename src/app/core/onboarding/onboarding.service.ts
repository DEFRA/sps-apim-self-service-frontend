import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { switchMap, timeout } from 'rxjs';
import { CsrfService } from '../auth/csrf.service';
import {
  CreateOnboardingRequest,
  OnboardingRequest,
  OpenApiValidation
} from './onboarding.models';

@Injectable({ providedIn: 'root' })
export class OnboardingService {
  private readonly http = inject(HttpClient);
  private readonly csrf = inject(CsrfService);

  createDraft(request: CreateOnboardingRequest) {
    return this.csrf.refresh().pipe(
      switchMap(() =>
        this.http.post<OnboardingRequest>('/api/onboarding-requests', request)
      )
    );
  }

  updateDraft(requestId: string, request: CreateOnboardingRequest) {
    return this.csrf.refresh().pipe(
      switchMap(() =>
        this.http.put<OnboardingRequest>(
          `/api/onboarding-requests/${encodeURIComponent(requestId)}`,
          request
        )
      )
    );
  }

  getRequests() {
    return this.http.get<OnboardingRequest[]>('/api/onboarding-requests').pipe(
      timeout({ first: 10000 })
    );
  }

  getRequest(requestId: string) {
    return this.http.get<OnboardingRequest>(
      `/api/onboarding-requests/${encodeURIComponent(requestId)}`
    ).pipe(
      timeout({ first: 10000 })
    );
  }

  submitRequest(requestId: string) {
    return this.csrf.refresh().pipe(
      switchMap(() =>
        this.http.post<OnboardingRequest>(
          `/api/onboarding-requests/${encodeURIComponent(requestId)}/submit`,
          null
        )
      )
    );
  }

  uploadOpenApi(requestId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file, file.name);

    return this.csrf.refresh().pipe(
      switchMap(() =>
        this.http.post<OpenApiValidation>(
          `/api/onboarding-requests/${encodeURIComponent(requestId)}/openapi`,
          formData
        )
      )
    );
  }
}
