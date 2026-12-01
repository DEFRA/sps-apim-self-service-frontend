import {
    Routes
} from '@angular/router';

import {
    adminGuard,
    authGuard
} from './core/auth/auth.guard';

export const routes: Routes = [

    // ---------------------------------------------------------
    // Public routes
    // ---------------------------------------------------------

    {
        path: '',
        pathMatch: 'full',
        title: 'Home',

        loadComponent: () =>
            import(
                './features/landing/landing.component'
            ).then(
                module =>
                    module.LandingComponent
            )
    },

    {
        path: 'login',
        title: 'Sign in',

        loadComponent: () =>
            import(
                './features/login/login.component'
            ).then(
                module =>
                    module.LoginComponent
            )
    },

    {
        path: 'request-access',
        title: 'Request access to the portal',

        loadComponent: () =>
            import(
                './features/account/request-access/request-access.component'
            ).then(
                module =>
                    module.RequestAccessComponent
            )
    },

    {
        path: 'activate',
        title: 'Activate your account',

        loadComponent: () =>
            import(
                './features/account/activate/activate.component'
            ).then(
                module =>
                    module.ActivateComponent
            )
    },

    {
        path: 'forgot-password',
        title: 'Reset your password',

        loadComponent: () =>
            import(
                './features/account/forgot-password/forgot-password.component'
            ).then(
                module =>
                    module.ForgotPasswordComponent
            )
    },
    {
        path: 'forgot-password/confirmation',
        title: 'Check your email',

        loadComponent: () =>
            import(
                './features/account/forgot-password/forgot-password-confirmation.component'
            ).then(
                module =>
                    module.ForgotPasswordConfirmationComponent
            )
    },
    {
        path: 'admin/users',
        title: 'Users and project access',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/users/manage-users/manage-users.component'
            ).then(
                module =>
                    module.ManageUsersComponent
            )
    },
    {
        path: 'admin/projects/new',
        title: 'Create a project',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/projects/create-project.component'
            ).then(
                module =>
                    module.CreateProjectComponent
            )
    },
    {
        path: 'admin/projects',
        pathMatch: 'full',
        title: 'Projects',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/projects/projects.component'
            ).then(
                module =>
                    module.ProjectsComponent
            )
    },
    {
        path: 'admin/users/:userId/access',
        title: 'Manage access',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/users/manage-access/manage-access.component'
            ).then(
                module =>
                    module.ManageAccessComponent
            )
    },
    {
        path: 'reset-password',
        title: 'Create a new password',

        loadComponent: () =>
            import(
                './features/account/reset-password/reset-password.component'
            ).then(
                module =>
                    module.ResetPasswordComponent
            )
    },

    // ---------------------------------------------------------
    // Authenticated routes
    // ---------------------------------------------------------

    {
        path: 'dashboard',
        title: 'Dashboard',

        canActivate: [
            authGuard
        ],

        loadComponent: () =>
            import(
                './features/dashboard/dashboard.component'
            ).then(
                module =>
                    module.DashboardComponent
            )
    },

    {
        path: 'onboarding/new',
        title: 'Enter the API configuration',

        canActivate: [
            authGuard
        ],

        loadComponent: () =>
            import(
                './features/onboarding/start-request/start-request.component'
            ).then(
                module =>
                    module.StartRequestComponent
            )
    },

    {
        path: 'onboarding/:requestId/edit',
        title: 'Edit API onboarding request',

        canActivate: [
            authGuard
        ],

        loadComponent: () =>
            import(
                './features/onboarding/start-request/start-request.component'
            ).then(
                module =>
                    module.StartRequestComponent
            )
    },

    {
        path: 'onboarding/requests',
        title: 'Your API onboarding requests',

        canActivate: [
            authGuard
        ],

        loadComponent: () =>
            import(
                './features/onboarding/requests/requests.component'
            ).then(
                module =>
                    module.RequestsComponent
            )
    },

    {
        path: 'onboarding/:requestId/openapi',
        title: 'Upload your OpenAPI specification',

        canActivate: [
            authGuard
        ],

        loadComponent: () =>
            import(
                './features/onboarding/upload-openapi/upload-openapi.component'
            ).then(
                module =>
                    module.UploadOpenApiComponent
            )
    },

    {
        path: 'onboarding/:requestId/check-answers',
        title: 'Check your answers before submitting',

        canActivate: [
            authGuard
        ],

        loadComponent: () =>
            import(
                './features/onboarding/check-answers/check-answers.component'
            ).then(
                module =>
                    module.CheckAnswersComponent
            )
    },

    {
        path: 'onboarding/:requestId/submitted',
        title: 'API onboarding request submitted',

        canActivate: [
            authGuard
        ],

        loadComponent: () =>
            import(
                './features/onboarding/submitted/submitted.component'
            ).then(
                module =>
                    module.SubmittedComponent
            )
    },

    // ---------------------------------------------------------
    // Administrator routes
    // ---------------------------------------------------------

    {
        path: 'admin',
        title: 'ICC administration',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/admin.component'
            ).then(
                module =>
                    module.AdminComponent
            )
    },

    {
        path: 'admin/access-requests',
        title: 'Portal access requests',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/access-requests/access-requests.component'
            ).then(
                module =>
                    module.AccessRequestsComponent
            )
    },

    {
        path: 'admin/onboarding-requests',
        title: 'API onboarding requests',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/onboarding-requests/onboarding-requests.component'
            ).then(
                module =>
                    module.AdminOnboardingRequestsComponent
            )
    },

    {
        path: 'admin/access-requests/:requestId',
        title: 'Review access request',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/access-requests/access-requests.component'
            ).then(
                module =>
                    module.AccessRequestsComponent
            )
    },

    {
        path: 'admin/users/create',
        title: 'Create portal user',

        canActivate: [
            authGuard,
            adminGuard
        ],

        loadComponent: () =>
            import(
                './features/admin/users/create-user/create-user.component'
            ).then(
                module =>
                    module.CreateUserComponent
            )
    },

    // ---------------------------------------------------------
    // Forbidden
    // ---------------------------------------------------------

    {
        path: 'forbidden',
        title: 'You do not have permission to view this page',

        loadComponent: () =>
            import(
                './features/forbidden/forbidden.component'
            ).then(
                module =>
                    module.ForbiddenComponent
            )
    },

    // THIS MUST BE LAST.
    {
        path: '**',
        redirectTo: 'login'
    }

];