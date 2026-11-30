import {
  ApplicationConfig
} from '@angular/core';

import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import {
  provideRouter,
  TitleStrategy
} from '@angular/router';

import {
  routes
} from './app.routes';

import {
  AppTitleStrategy
} from './app-title.strategy';

import {
  credentialsInterceptor
} from './core/http/credentials.interceptor';

import {
  apiBaseUrlInterceptor
} from './core/http/api-base-url.interceptor';

import {
  authenticationResponseInterceptor
} from './core/http/authentication-response.interceptor';

export const appConfig:
  ApplicationConfig = {

  providers: [

    provideRouter(
      routes
    ),

    {
      provide: TitleStrategy,
      useClass: AppTitleStrategy
    },

    provideHttpClient(

      withInterceptors([

        apiBaseUrlInterceptor,

        // Adds cookies and CSRF header.
        credentialsInterceptor,

        // Handles rejected/expired authentication sessions.
        authenticationResponseInterceptor

      ])

    )

  ]

};