import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Dashboard — AutoClip AI',
    },
    {
        path: 'processing',
        loadComponent: () =>
            import('./features/job-status/job-status.component').then(m => m.JobStatusComponent),
        title: 'Processing — AutoClip AI',
    },
    {
        path: 'results/:jobId',
        loadComponent: () =>
            import('./features/results/results.component').then(m => m.ResultsComponent),
        title: 'Results — AutoClip AI',
    },
    {
        path: 'settings',
        loadComponent: () =>
            import('./features/settings/settings.component').then(m => m.SettingsComponent),
        title: 'Settings — AutoClip AI',
    },
    {
        path: '**',
        redirectTo: '',
    },
];
