import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../../core/api.service';
import { Customer } from '../../core/models';

@Component({
  selector: 'app-customers-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './customers-page.html'
})
export class CustomersPage {
  private readonly api = inject(ApiService);

  protected readonly customers = signal<Customer[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    email: ['', [Validators.required, Validators.email]]
  });

  constructor() {
    this.load();
  }

  private async load() {
    this.loading.set(true);
    try {
      this.customers.set(await this.api.getCustomers());
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }

  protected async create() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    try {
      const created = await this.api.createCustomer(this.form.getRawValue());
      this.customers.update(list => [...list, created]);
      this.form.reset();
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.saving.set(false);
    }
  }

  protected async remove(customer: Customer) {
    if (!confirm(`Kunde „${customer.name}“ löschen?`)) return;
    try {
      await this.api.deleteCustomer(customer.id);
      this.customers.update(list => list.filter(c => c.id !== customer.id));
      this.error.set(null);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
}
