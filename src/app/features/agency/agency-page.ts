import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AdminApiService,
  describeHttpError,
} from '../../core/api/admin-api.service';
import { AgencyWrite } from '../../core/models/admin.models';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <header class="page-header">
      <div>
        <h1>Datos de la inmobiliaria</h1>
        <p>
          Estos son los datos de contacto que se muestran en la tarjeta de
          contacto de la home del frontal público.
        </p>
      </div>
    </header>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }
    @if (message()) {
      <div class="alert success">{{ message() }}</div>
    }

    <section class="card">
      <div class="card-title">
        <h2>Editar datos</h2>
        @if (loading()) {
          <span class="muted small">Cargando…</span>
        }
      </div>
      <div class="card-body">
        @if (loading()) {
          <div class="loading">Cargando datos de la inmobiliaria…</div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()" class="stack">
            <div class="form-field">
              <label for="name">Nombre comercial *</label>
              <input
                id="name"
                type="text"
                formControlName="name"
                maxlength="120"
              />
              @if (form.controls.name.touched && form.controls.name.invalid) {
                <span class="error">El nombre es obligatorio.</span>
              }
            </div>
            <div class="form-field">
              <label for="streetAddress">Calle y número *</label>
              <input
                id="streetAddress"
                type="text"
                formControlName="streetAddress"
                maxlength="160"
              />
              @if (
                form.controls.streetAddress.touched &&
                form.controls.streetAddress.invalid
              ) {
                <span class="error">La dirección es obligatoria.</span>
              }
            </div>
            <div class="grid-2">
              <div class="form-field">
                <label for="postalCode">Código postal *</label>
                <input
                  id="postalCode"
                  type="text"
                  formControlName="postalCode"
                  maxlength="10"
                />
                @if (
                  form.controls.postalCode.touched &&
                  form.controls.postalCode.invalid
                ) {
                  <span class="error">El código postal es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="locality">Localidad *</label>
                <input
                  id="locality"
                  type="text"
                  formControlName="locality"
                  maxlength="80"
                />
                @if (
                  form.controls.locality.touched &&
                  form.controls.locality.invalid
                ) {
                  <span class="error">La localidad es obligatoria.</span>
                }
              </div>
            </div>
            <div class="form-field">
              <label for="province">Provincia *</label>
              <input
                id="province"
                type="text"
                formControlName="province"
                maxlength="80"
              />
              @if (
                form.controls.province.touched && form.controls.province.invalid
              ) {
                <span class="error">La provincia es obligatoria.</span>
              }
            </div>
            <div class="grid-2">
              <div class="form-field">
                <label for="phone">Teléfono *</label>
                <input
                  id="phone"
                  type="tel"
                  formControlName="phone"
                  maxlength="30"
                />
                @if (form.controls.phone.touched && form.controls.phone.invalid) {
                  <span class="error">El teléfono es obligatorio.</span>
                }
              </div>
              <div class="form-field">
                <label for="email">Email *</label>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  maxlength="160"
                />
                @if (form.controls.email.touched && form.controls.email.invalid) {
                  <span class="error"
                    >Introduce un email válido.</span
                  >
                }
              </div>
            </div>
            <div class="form-field">
              <label for="openingHours">Horario *</label>
              <input
                id="openingHours"
                type="text"
                formControlName="openingHours"
                maxlength="160"
              />
              @if (
                form.controls.openingHours.touched &&
                form.controls.openingHours.invalid
              ) {
                <span class="error">El horario es obligatorio.</span>
              }
            </div>
            <button class="btn" type="submit" [disabled]="saving()">
              {{ saving() ? 'Guardando…' : 'Guardar cambios' }}
            </button>
          </form>
        }
      </div>
    </section>
  `,
})
export class AgencyPage {
  private readonly api = inject(AdminApiService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    streetAddress: ['', [Validators.required, Validators.maxLength(160)]],
    postalCode: ['', [Validators.required, Validators.maxLength(10)]],
    locality: ['', [Validators.required, Validators.maxLength(80)]],
    province: ['', [Validators.required, Validators.maxLength(80)]],
    phone: ['', [Validators.required, Validators.maxLength(30)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(160)]],
    openingHours: ['', [Validators.required, Validators.maxLength(160)]],
  });

  constructor() {
    this.load();
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Revisa los campos obligatorios y el email.');
      return;
    }
    const value = this.form.getRawValue();
    const body: AgencyWrite = {
      name: String(value.name ?? '').trim(),
      streetAddress: String(value.streetAddress ?? '').trim(),
      postalCode: String(value.postalCode ?? '').trim(),
      locality: String(value.locality ?? '').trim(),
      province: String(value.province ?? '').trim(),
      phone: String(value.phone ?? '').trim(),
      email: String(value.email ?? '').trim(),
      openingHours: String(value.openingHours ?? '').trim(),
    };

    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.api.updateAgency(body).subscribe({
      next: ({ data }) => {
        this.saving.set(false);
        this.form.patchValue(data);
        this.message.set('Datos de la inmobiliaria actualizados.');
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(describeHttpError(error));
      },
    });
  }

  private load(): void {
    this.loading.set(true);
    this.api.getAgency().subscribe({
      next: ({ data }) => {
        this.loading.set(false);
        this.form.patchValue(data);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(describeHttpError(error));
      },
    });
  }
}
