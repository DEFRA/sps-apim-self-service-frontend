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