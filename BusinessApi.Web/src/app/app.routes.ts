import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'customers' },
  {
    path: 'customers',
    title: 'Kunden',
    loadComponent: () => import('./pages/customers/customers-page').then(m => m.CustomersPage)
  },
  {
    path: 'customers/:id',
    title: 'Kunde',
    loadComponent: () => import('./pages/customer-detail/customer-detail-page').then(m => m.CustomerDetailPage)
  },
  {
    path: 'invoices',
    title: 'Rechnungen',
    loadComponent: () => import('./pages/invoices/invoices-page').then(m => m.InvoicesPage)
  },
  { path: '**', redirectTo: 'customers' }
];
