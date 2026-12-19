import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CreateInvoiceInput, Customer, CustomerInput, Invoice } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  // Customers
  getCustomers() {
    return firstValueFrom(this.http.get<Customer[]>('/api/customers'));
  }

  getCustomer(id: number) {
    return firstValueFrom(this.http.get<Customer>(`/api/customers/${id}`));
  }

  getCustomerInvoices(id: number) {
    return firstValueFrom(this.http.get<Invoice[]>(`/api/customers/${id}/invoices`));
  }

  createCustomer(input: CustomerInput) {
    return firstValueFrom(this.http.post<Customer>('/api/customers', input));
  }

  updateCustomer(id: number, input: CustomerInput) {
    return firstValueFrom(this.http.put<void>(`/api/customers/${id}`, input));
  }

  deleteCustomer(id: number) {
    return firstValueFrom(this.http.delete<void>(`/api/customers/${id}`));
  }

  // Invoices
  getInvoices() {
    return firstValueFrom(this.http.get<Invoice[]>('/api/invoices'));
  }

  createInvoice(input: CreateInvoiceInput) {
    return firstValueFrom(this.http.post<Invoice>('/api/invoices', input));
  }

  updateInvoice(id: number, amount: number) {
    return firstValueFrom(this.http.put<void>(`/api/invoices/${id}`, { amount }));
  }

  deleteInvoice(id: number) {
    return firstValueFrom(this.http.delete<void>(`/api/invoices/${id}`));
  }
}

/** Turns an API error (ProblemDetails) into a readable message. */
export function errorMessage(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) return 'Unbekannter Fehler.';
  if (err.status === 0) return 'Die API ist nicht erreichbar. Läuft sie auf http://localhost:5217?';

  const problem = err.error as { title?: string; detail?: string; errors?: Record<string, string[]> } | null;
  if (problem?.errors) return Object.values(problem.errors).flat().join(' ');
  if (err.status === 409 && problem?.title === 'Customer has invoices') {
    return 'Der Kunde hat noch Rechnungen. Lösche zuerst die Rechnungen.';
  }
  if (err.status === 404) return 'Nicht gefunden.';
  return problem?.detail ?? problem?.title ?? `Fehler ${err.status}`;
}
