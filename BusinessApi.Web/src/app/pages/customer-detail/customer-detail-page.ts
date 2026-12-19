import { Component, computed, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../../core/api.service';
import { Customer, Invoice } from '../../core/models';

@Component({
  selector: 'app-customer-detail-page',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  templateUrl: './customer-detail-page.html'
})
export class CustomerDetailPage {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  /** Bound from the :id route parameter. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly customer = signal<Customer | null>(null);
  protected readonly invoices = signal<Invoice[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(null);
  protected readonly editingInvoiceId = signal<number | null>(null);

  protected readonly total = computed(() => this.invoices().reduce((sum, i) => sum + i.amount, 0));

  protected readonly customerForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    email: ['', [Validators.required, Validators.email]]
  });

  protected readonly invoiceForm = this.fb.group({
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]]
  });

  protected readonly editAmount = this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]);

  constructor() {
    effect(() => this.load(this.id()));
  }

  private async load(id: number) {
    this.loading.set(true);
    try {
      const [customer, invoices] = await Promise.all([
        this.api.getCustomer(id),
        this.api.getCustomerInvoices(id)
      ]);
      this.customer.set(customer);
      this.invoices.set(invoices);
      this.customerForm.reset({ name: customer.name, email: customer.email });
      this.error.set(null);
    } catch (e) {
      this.customer.set(null);
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  protected async saveCustomer() {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }
    const value = this.customerForm.getRawValue();
    try {
      await this.api.updateCustomer(this.id(), value);
      this.customer.set({ id: this.id(), ...value });
      this.customerForm.markAsPristine();
      this.flash('Kunde gespeichert.');
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected async deleteCustomer() {
    if (!confirm(`Kunde „${this.customer()?.name}“ löschen?`)) return;
    try {
      await this.api.deleteCustomer(this.id());
      await this.router.navigate(['/customers']);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected async addInvoice() {
    const amount = this.invoiceForm.getRawValue().amount;
    if (this.invoiceForm.invalid || amount === null) {
      this.invoiceForm.markAllAsTouched();
      return;
    }
    try {
      const created = await this.api.createInvoice({ customerId: this.id(), amount });
      this.invoices.update(list => [...list, created]);
      this.invoiceForm.reset();
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected startEdit(invoice: Invoice) {
    this.editingInvoiceId.set(invoice.id);
    this.editAmount.reset(invoice.amount);
  }

  protected async saveInvoice(invoice: Invoice) {
    const amount = this.editAmount.value;
    if (this.editAmount.invalid || amount === null) {
      this.editAmount.markAsTouched();
      return;
    }
    try {
      await this.api.updateInvoice(invoice.id, amount);
      this.invoices.update(list => list.map(i => (i.id === invoice.id ? { ...i, amount } : i)));
      this.editingInvoiceId.set(null);
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected async deleteInvoice(invoice: Invoice) {
    if (!confirm(`Rechnung #${invoice.id} löschen?`)) return;
    try {
      await this.api.deleteInvoice(invoice.id);
      this.invoices.update(list => list.filter(i => i.id !== invoice.id));
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  private flash(message: string) {
    this.error.set(null);
    this.notice.set(message);
    setTimeout(() => this.notice.set(null), 2500);
  }
}
