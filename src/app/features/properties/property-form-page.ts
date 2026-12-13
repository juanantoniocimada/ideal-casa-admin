import { Component, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AdminApiService,
  describeHttpError,
} from '../../core/api/admin-api.service';
import {
  Category,
  PropertyFeatureInput,
  PropertyWrite,
} from '../../core/models/admin.models';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <header class="page-header">
      <div>
        <a class="muted small" routerLink="/properties">← Volver a inmuebles</a>
        <h1>{{ isEdit ? 'Editar inmueble' : 'Nuevo inmueble' }}</h1>
        <p>
          Los campos se envían a los endpoints administrativos existentes. Los
          campos opcionales vacíos se guardan como nulos.
        </p>
      </div>
      <div class="actions">
        @if (isEdit && propertyId) {
          <a class="btn secondary" [routerLink]="['/properties', propertyId]"
            >Ver detalle</a
          >
        }
      </div>
    </header>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="card loading">Cargando formulario…</div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" class="stack">
        <section class="card">
          <div class="card-title"><h2>Datos principales</h2></div>
          <div class="card-body form-grid">
            <div class="form-field span-2">
              <label for="title">Título *</label>
              <input id="title" type="text" formControlName="title" />
              @if (form.controls.title.touched && form.controls.title.invalid) {
                <span class="error">El título es obligatorio.</span>
              }
            </div>
            <div class="form-field">
              <label for="sourceReference">Referencia</label>
              <input
                id="sourceReference"
                type="text"
                formControlName="sourceReference"
              />
            </div>
            <div class="form-field">
              <label for="slug">Slug</label>
              <input id="slug" type="text" formControlName="slug" />
            </div>
            <div class="form-field">
              <label for="propertyType">Tipo</label>
              <select id="propertyType" formControlName="propertyType">
                <option value="">Sin especificar</option>
                <option value="piso">Piso</option>
                <option value="casa">Casa</option>
                <option value="atico">Ático</option>
                <option value="apartamento">Apartamento</option>
                <option value="loft">Loft</option>
                <option value="local">Local</option>
                <option value="parcela">Parcela</option>
              </select>
            </div>
            <div class="form-field">
              <label for="operation">Operación</label>
              <select id="operation" formControlName="operation">
                <option value="">Sin especificar</option>
                <option value="venta">Venta</option>
                <option value="alquiler">Alquiler</option>
              </select>
            </div>
            <div class="form-field">
              <label for="locality">Localidad</label>
              <input id="locality" type="text" formControlName="locality" />
            </div>
            <div class="form-field">
              <label for="active">Estado</label>
              <select id="active" formControlName="active">
                <option [ngValue]="true">Activo</option>
                <option [ngValue]="false">Inactivo</option>
              </select>
            </div>
            <div class="form-field">
              <label for="price">Precio (€)</label>
              <input id="price" type="number" min="0" formControlName="price" />
              @if (form.controls.price.touched && form.controls.price.invalid) {
                <span class="error">El precio no puede ser negativo.</span>
              }
            </div>
            <div class="form-field">
              <label for="builtAreaM2">Superficie construida (m²)</label>
              <input
                id="builtAreaM2"
                type="number"
                min="0"
                formControlName="builtAreaM2"
              />
            </div>
            <div class="form-field">
              <label for="plotAreaM2">Superficie parcela (m²)</label>
              <input
                id="plotAreaM2"
                type="number"
                min="0"
                formControlName="plotAreaM2"
              />
            </div>
          </div>
        </section>

        <section class="card">
          <div class="card-title"><h2>Descripciones</h2></div>
          <div class="card-body form-grid">
            <div class="form-field span-2">
              <label for="shortDescription">Descripción corta</label>
              <textarea
                id="shortDescription"
                formControlName="shortDescription"
              ></textarea>
            </div>
            <div class="form-field span-2">
              <label for="description">Descripción</label>
              <textarea
                id="description"
                formControlName="description"
                style="min-height: 140px"
              ></textarea>
            </div>
          </div>
        </section>

        <section class="card">
          <div class="card-title">
            <h2>Categorías</h2>
            <span class="muted small"
              >{{ selectedCategories().length }} seleccionadas</span
            >
          </div>
          <div class="card-body">
            @if (categories().length) {
              <div class="checkboxes">
                @for (category of categories(); track category.id) {
                  <label>
                    <input
                      type="checkbox"
                      [checked]="selectedCategories().includes(category.id)"
                      (change)="toggleCategory(category.id, $event)"
                    />
                    {{ category.name }}
                    <span class="muted small"
                      >({{ category.propertyCount }})</span
                    >
                  </label>
                }
              </div>
            } @else {
              <p class="muted small">No se pudieron cargar las categorías.</p>
            }
          </div>
        </section>

        <section class="card">
          <div class="card-title">
            <h2>Características</h2>
            <button
              class="btn secondary small"
              type="button"
              (click)="addFeature()"
            >
              Añadir característica
            </button>
          </div>
          <div class="card-body stack">
            @if (features.length === 0) {
              <p class="muted small">Sin características añadidas.</p>
            }
            @for (
              feature of featureControls;
              track feature;
              let index = $index
            ) {
              <div class="row-item" [formGroup]="feature">
                <div class="form-field">
                  <label>Nombre original</label>
                  <input
                    type="text"
                    formControlName="nameOriginal"
                    placeholder="Dormitorios"
                  />
                </div>
                <div class="form-field">
                  <label>Valor original</label>
                  <input
                    type="text"
                    formControlName="valueOriginal"
                    placeholder="3"
                  />
                </div>
                <div class="form-field">
                  <label>Clave normalizada</label>
                  <input
                    type="text"
                    formControlName="normalizedKey"
                    placeholder="bedrooms"
                  />
                </div>
                <div class="form-field">
                  <label>Valor numérico</label>
                  <input type="number" formControlName="valueNumber" />
                </div>
                <div class="form-field">
                  <label>Valor booleano</label>
                  <select formControlName="valueBoolean">
                    <option value="">—</option>
                    <option value="true">Sí</option>
                    <option value="false">No</option>
                  </select>
                </div>
                <div class="form-field">
                  <label>Unidad</label>
                  <input
                    type="text"
                    formControlName="valueUnit"
                    placeholder="m²"
                  />
                </div>
                <button
                  class="btn danger small"
                  type="button"
                  (click)="removeFeature(index)"
                >
                  Quitar
                </button>
              </div>
            }
          </div>
        </section>

        <div class="split-actions">
          <a class="btn secondary" routerLink="/properties">Cancelar</a>
          <button class="btn" type="submit" [disabled]="saving()">
            {{ saving() ? 'Guardando…' : 'Guardar inmueble' }}
          </button>
        </div>
      </form>
    }
  `,
})
export class PropertyFormPage {
  private readonly api = inject(AdminApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly propertyId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEdit = this.propertyId !== null;

  readonly form = this.fb.group({
    title: ['', Validators.required],
    sourceReference: [''],
    slug: [''],
    propertyType: [''],
    operation: [''],
    locality: [''],
    active: [true as boolean],
    price: [null as number | null, [Validators.min(0)]],
    builtAreaM2: [null as number | null, [Validators.min(0)]],
    plotAreaM2: [null as number | null, [Validators.min(0)]],
    shortDescription: [''],
    description: [''],
    features: this.fb.array<FormGroup>([]),
  });

  readonly categories = signal<Category[]>([]);
  readonly selectedCategories = signal<number[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');

  get featureControls() {
    return this.form.controls.features.controls;
  }

  get features(): FormArray {
    return this.form.controls.features;
  }

  constructor() {
    this.api.listCategories().subscribe({
      next: ({ data }) => this.categories.set(data),
      error: () => this.categories.set([]),
    });
    if (this.propertyId) this.load(this.propertyId);
    else this.loading.set(false);
  }

  toggleCategory(id: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedCategories.update((ids) =>
      checked
        ? [...new Set([...ids, id])]
        : ids.filter((candidate) => candidate !== id),
    );
  }

  addFeature(): void {
    this.features.push(this.featureGroup({}));
  }

  removeFeature(index: number): void {
    this.features.removeAt(index);
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Revisa los campos marcados antes de guardar.');
      return;
    }

    const value = this.form.getRawValue();
    const body: PropertyWrite = {
      title: String(value.title ?? '').trim(),
      sourceReference: this.optionalString(value.sourceReference),
      slug: this.optionalString(value.slug),
      propertyType: this.optionalString(value.propertyType),
      operation: this.optionalString(value.operation),
      locality: this.optionalString(value.locality),
      active: Boolean(value.active),
      price: this.optionalNumber(value.price),
      builtAreaM2: this.optionalNumber(value.builtAreaM2),
      plotAreaM2: this.optionalNumber(value.plotAreaM2),
      shortDescription: this.optionalString(value.shortDescription),
      description: this.optionalString(value.description),
      categories: this.selectedCategories(),
      features: this.buildFeatures(value.features as FeatureRow[]),
    };

    this.saving.set(true);
    this.error.set('');
    const request =
      this.isEdit && this.propertyId
        ? this.api.updateProperty(this.propertyId, body)
        : this.api.createProperty(body);

    request.subscribe({
      next: (response) => {
        this.saving.set(false);
        void this.router.navigate(['/properties', response.data.id]);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(describeHttpError(error));
      },
    });
  }

  private load(id: number): void {
    this.loading.set(true);
    this.api.getProperty(id).subscribe({
      next: ({ data }) => {
        this.form.patchValue({
          title: data.title ?? '',
          sourceReference: data.reference ?? '',
          slug: data.slug ?? '',
          propertyType: data.propertyType ?? '',
          operation: data.operation ?? '',
          locality: data.locality ?? '',
          active: data.active,
          price: data.price,
          builtAreaM2: data.builtAreaM2,
          plotAreaM2: data.plotAreaM2,
          shortDescription: data.shortDescriptionOriginal ?? '',
          description: data.descriptionOriginal ?? '',
        });
        this.selectedCategories.set(
          (data.categories ?? []).map((category) => category.id),
        );
        this.features.clear();
        for (const feature of data.features ?? []) {
          this.features.push(
            this.featureGroup({
              nameOriginal: feature.originalName,
              valueOriginal: feature.originalValue,
              normalizedKey: feature.key ?? '',
              valueNumber:
                typeof feature.value === 'number'
                  ? feature.value
                  : typeof feature.valueNumber === 'number'
                    ? feature.valueNumber
                    : null,
              valueBoolean:
                typeof feature.value === 'boolean'
                  ? String(feature.value)
                  : feature.valueBoolean === true
                    ? 'true'
                    : feature.valueBoolean === false
                      ? 'false'
                      : '',
              valueUnit: feature.unit ?? '',
            }),
          );
        }
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(describeHttpError(error));
        this.loading.set(false);
      },
    });
  }

  private featureGroup(value: Partial<FeatureRow>) {
    return this.fb.group({
      nameOriginal: [value.nameOriginal ?? ''],
      valueOriginal: [value.valueOriginal ?? ''],
      normalizedKey: [value.normalizedKey ?? ''],
      valueNumber: [value.valueNumber ?? (null as number | null)],
      valueBoolean: [value.valueBoolean ?? ''],
      valueUnit: [value.valueUnit ?? ''],
    });
  }

  private buildFeatures(rows: FeatureRow[]): PropertyFeatureInput[] {
    return rows
      .filter((row) => row.nameOriginal?.trim() || row.valueOriginal?.trim())
      .map((row) => ({
        nameOriginal: String(row.nameOriginal ?? '').trim() || 'Característica',
        valueOriginal: String(row.valueOriginal ?? '').trim(),
        normalizedKey: this.optionalString(row.normalizedKey),
        valueNumber: this.optionalNumber(row.valueNumber),
        valueBoolean:
          row.valueBoolean === 'true'
            ? true
            : row.valueBoolean === 'false'
              ? false
              : null,
        valueUnit: this.optionalString(row.valueUnit),
      }));
  }

  private optionalString(value: string | null | undefined): string | null {
    const trimmed = String(value ?? '').trim();
    return trimmed ? trimmed : null;
  }

  private optionalNumber(
    value: number | string | null | undefined,
  ): number | null {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }
}

interface FeatureRow {
  nameOriginal: string;
  valueOriginal: string;
  normalizedKey: string;
  valueNumber: number | null;
  valueBoolean: string;
  valueUnit: string;
}
