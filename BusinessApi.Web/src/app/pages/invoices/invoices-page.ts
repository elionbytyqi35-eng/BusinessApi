import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../../core/api.service';
import { Customer, Invoice } from '../../core/models';

@Component({
  selector: 'app-invoices-page',
  imports: [ReactiveFormsModule, FormsModule, RouterLink, CurrencyPipe],
  templateUrl: './invoices-page.html'
})
export class InvoicesPage {
  private readonly api = inject(ApiService);

  protected readonly invoices = signal<Invoice[]>([]);
  protected readonly customers = signal<Customer[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly filterCustomerId = signal<number | null>(null);

  protected readonly customerNames = computed(
    () => new Map(this.customers().map(c => [c.id, c.name]))
  );

  protected readonly visibleInvoices = computed(() => {
    const id = this.filterCustomerId();
    return id === null ? this.invoices() : this.invoices().filter(i => i.customerId === id);
  });

  protected readonly total = computed(() => this.visibleInvoices().reduce((sum, i) => sum + i.amount, 0));

  protected readonly form = inject(FormBuilder).group({
    customerId: [null as number | null, Validators.required],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]]
  });

  constructor() {
    this.load();
  }

  private async load() {
    this.loading.set(true);
    try {
      const [invoices, customers] = await Promise.all([this.api.getInvoices(), this.api.getCustomers()]);
      this.invoices.set(invoices);
      this.customers.set(customers);
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  protected async create() {
    const { customerId, amount } = this.form.getRawValue();
    if (this.form.invalid || customerId === null || amount === null) {
      this.form.markAllAsTouched();
      return;
    }
    try {
      const created = await this.api.createInvoice({ customerId, amount });
      this.invoices.update(list => [...list, created]);
      this.form.reset({ customerId, amount: null });
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected async remove(invoice: Invoice) {
    if (!confirm(`Rechnung #${invoice.id} löschen?`)) return;
    try {
      await this.api.deleteInvoice(invoice.id);
      this.invoices.update(list => list.filter(i => i.id !== invoice.id));
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
}
