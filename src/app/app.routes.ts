import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard-page').then(
        (m) => m.DashboardPage,
      ),
  },
  {
    path: 'properties',
    loadComponent: () =>
      import('./features/properties/property-list-page').then(
        (m) => m.PropertyListPage,
      ),
  },
  {
    path: 'properties/new',
    loadComponent: () =>
      import('./features/properties/property-form-page').then(
        (m) => m.PropertyFormPage,
      ),
  },
  {
    path: 'properties/:id',
    loadComponent: () =>
      import('./features/properties/property-detail-page').then(
        (m) => m.PropertyDetailPage,
      ),
  },
  {
    path: 'properties/:id/edit',
    loadComponent: () =>
      import('./features/properties/property-form-page').then(
        (m) => m.PropertyFormPage,
      ),
  },
  {
    path: 'filters',
    loadComponent: () =>
      import('./features/filters/filter-list-page').then(
        (m) => m.FilterListPage,
      ),
  },
  {
    path: 'home-sections',
    loadComponent: () =>
      import('./features/home-sections/home-sections-page').then(
        (m) => m.HomeSectionsPage,
      ),
  },
  {
    path: 'agency',
    loadComponent: () =>
      import('./features/agency/agency-page').then((m) => m.AgencyPage),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found-page').then((m) => m.NotFoundPage),
  },
];
