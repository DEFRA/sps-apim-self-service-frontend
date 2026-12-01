export interface CreateOnboardingRequest {
  apiName: string;
  apiDisplayName: string;
  apiVersion: string;
  baseBackendUrl: string;
  backendScopeIdKeyName: string;
  frontendClientIdKeyName: string;
  tenantId: string;
  rateLimitCalls: number;
  rateLimitPeriodSeconds: number;
  developmentBackendUrl: string;
  testBackendUrl: string;
  preProductionBackendUrl: string;
}

export interface OnboardingRequest {
  id: string;
  apiName: string;
  apiDisplayName: string;
  apiVersion: string;
  baseBackendUrl: string;
  backendScopeIdKeyName: string;
  frontendClientIdKeyName: string;
  tenantId: string;
  rateLimitCalls: number;
  rateLimitPeriodSeconds: number;
  developmentBackendUrl: string;
  testBackendUrl: string;
  preProductionBackendUrl: string;
  status: string;
  openApiFileName: string | null;
  openApiFileSize?: number | null;
  openApiFormatVersion: string | null;
  openApiTitle: string | null;
  openApiApiVersion: string | null;
  openApiPathCount: number | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface OpenApiValidation {
  fileName: string;
  fileSize: number;
  formatVersion: string;
  title: string;
  apiVersion: string;
  pathCount: number;
}
