import { Component, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  AdminApiService,
  describeHttpError,
} from '../../core/api/admin-api.service';
import {
  FeaturedProperty,
  HomeSection,
  HomeSectionWrite,
} from '../../core/models/admin.models';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <header class="page-header">
      <div>
        <h1>Portada</h1>
        <p>
          Gestiona los inmuebles destacados y el texto informativo que se muestran en la portada pública.
        </p>
      </div>
    </header>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }
    @if (message()) {
      <div class="alert success">{{ message() }}</div>
    }

    <div class="grid-2">
      <section class="card">
        <div class="card-title">
          <h2>Inmuebles destacados</h2>
          <span class="muted small">{{ featuredCount() }} destacados</span>
        </div>
        @if (loadingFeatured()) {
          <div class="loading">Cargando destacados…</div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Dest.</th>
                  <th>Pos.</th>
                  <th>Ref.</th>
                  <th>Título</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (item of featured(); track item.id) {
                  <tr>
                    <td>{{ item.isFeatured ? 'Sí' : 'No' }}</td>
                    <td>{{ item.featuredPosition ?? '—' }}</td>
                    <td>{{ item.reference || '—' }}</td>
                    <td class="muted small">{{ item.title }}</td>
                    <td>
                      <div class="inline-actions">
                        <button class="btn secondary small" type="button" (click)="toggleFeatured(item)">
                          {{ item.isFeatured ? 'Quitar' : 'Destacar' }}
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>

      <section class="card">
        <div class="card-title">
          <h2>Texto bajo destacados</h2>
        </div>
        <div class="card-body">
          <form [formGroup]="textForm" (ngSubmit)="saveText()" class="stack">
            <div class="form-field">
              <label for="featuredText">Texto de portada</label>
              <textarea id="featuredText" rows="14" formControlName="value"></textarea>
            </div>
            <div class="actions">
              <button class="btn" type="submit" [disabled]="savingText()">
                {{ savingText() ? 'Guardando…' : 'Guardar texto' }}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>

    <div class="grid-2" style="margin-top:16px">
      <section class="card">
        <div class="card-title">
          <h2>Secciones (legado)</h2>
          <span class="muted small">{{ sections().length }} secciones</span>
        </div>
        @if (loading()) {
          <div class="loading">Cargando secciones…</div>
        } @else if (sections().length === 0) {
          <div class="empty">No hay secciones configuradas.</div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Criterios</th>
                  <th>Orden</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (section of sections(); track section.id) {
                  <tr>
                    <td>{{ section.title }}</td>
                    <td class="muted small">{{ criteriaLabel(section) }}</td>
                    <td>{{ section.sortOrder }}</td>
                    <td>
                      <span class="badge" [class.off]="!section.isPublished">
                        {{ section.isPublished ? 'Publicada' : 'Borrador' }}
                      </span>
                    </td>
                    <td>
                      <div class="inline-actions">
                        <button class="btn secondary small" type="button" (click)="edit(section)">Editar</button>
                        <button class="btn secondary small" type="button" (click)="togglePublished(section)">
                          {{ section.isPublished ? 'Ocultar' : 'Publicar' }}
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>

      <section class="card">
        <div class="card-title">
          <h2>{{ editingId() ? 'Editar sección' : 'Nueva sección' }}</h2>
          @if (editingId()) {
            <button class="btn ghost small" type="button" (click)="cancelEdit()">Cancelar edición</button>
          }
        </div>
        <div class="card-body">
          <form [formGroup]="form" (ngSubmit)="submit()" class="stack">
            <div class="form-field">
              <label for="title">Título *</label>
              <input id="title" type="text" formControlName="title" />
              @if (form.controls.title.touched && form.controls.title.invalid) {
                <span class="error">El título es obligatorio.</span>
              }
            </div>
            <div class="form-field">
              <label for="sortOrder">Orden</label>
              <input id="sortOrder" type="number" min="0" formControlName="sortOrder" />
            </div>
            <div class="checkboxes">
              <label><input type="checkbox" formControlName="isPublished" /> Publicada</label>
            </div>

            <div class="split-actions">
              <strong class="small">Criterios</strong>
              <button class="btn secondary small" type="button" (click)="addCriterion()">Añadir criterio</button>
            </div>
            @if (criteria.length === 0) {
              <p class="muted small">Sin criterios. La sección no mostrará inmuebles hasta añadir alguno.</p>
            }
            @for (criterion of criterionControls; track criterion; let index = $index) {
              <div class="row-item" [formGroup]="criterion">
                <div class="form-field">
                  <label>Clave</label>
                  <input type="text" formControlName="key" placeholder="locality" />
                </div>
                <div class="form-field">
                  <label>Valor</label>
                  <input type="text" formControlName="value" placeholder="Ronda" />
                </div>
                <button class="btn danger small" type="button" (click)="removeCriterion(index)">Quitar</button>
              </div>
            }
            <p class="hint">Claves fijas admitidas: propertyType, operation, locality, minPrice, maxPrice, minBuiltAreaM2, maxBuiltAreaM2, minPlotAreaM2 y maxPlotAreaM2; también las claves de filtros dinámicos.</p>

            <div class="actions">
              <button class="btn" type="submit" [disabled]="saving()">
                {{ saving() ? 'Guardando…' : editingId() ? 'Guardar cambios' : 'Crear sección' }}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  `,
})
export class HomeSectionsPage {
  private readonly api = inject(AdminApiService);
  private readonly fb = inject(FormBuilder);

  readonly sections = signal<HomeSection[]>([]);
  readonly featured = signal<FeaturedProperty[]>([]);
  readonly loading = signal(true);
  readonly loadingFeatured = signal(true);
  readonly saving = signal(false);
  readonly savingText = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly editingId = signal<number | null>(null);

  readonly form = this.fb.group({
    title: ['', Validators.required],
    sortOrder: [0],
    isPublished: [false],
    criteria: this.fb.array<FormGroup>([]),
  });

  readonly textForm = this.fb.group({
    value: [''],
  });

  get criteria(): FormArray {
    return this.form.controls.criteria;
  }

  get criterionControls() {
    return this.form.controls.criteria.controls;
  }

  constructor() {
    this.load();
    this.loadFeatured();
    this.loadText();
  }

  featuredCount() {
    return this.featured().filter((item) => Boolean(item.isFeatured)).length;
  }

  loadText(): void {
    this.api.getHomeFeaturedText().subscribe({
      next: ({ data }) => this.textForm.controls.value.setValue(data.value ?? ''),
      error: (error: unknown) => this.error.set(describeHttpError(error)),
    });
  }

  saveText(): void {
    this.savingText.set(true);
    this.error.set('');
    this.api.updateHomeFeaturedText(String(this.textForm.controls.value.value ?? '')).subscribe({
      next: () => {
        this.savingText.set(false);
        this.message.set('Texto de portada guardado.');
      },
      error: (error: unknown) => {
        this.savingText.set(false);
        this.error.set(describeHttpError(error));
      },
    });
  }

  loadFeatured(): void {
    this.loadingFeatured.set(true);
    this.api.listFeaturedProperties().subscribe({
      next: ({ data }) => {
        this.featured.set(data);
        this.loadingFeatured.set(false);
      },
      error: (error: unknown) => {
        this.error.set(describeHttpError(error));
        this.loadingFeatured.set(false);
      },
    });
  }

  toggleFeatured(item: FeaturedProperty): void {
    const next = !Boolean(item.isFeatured);
    const position = next ? this.nextFeaturedPosition() : null;
    this.api.setPropertyFeatured(item.id, next, position).subscribe({
      next: () => {
        this.message.set(next ? 'Inmueble marcado como destacado.' : 'Inmueble quitado de destacados.');
        this.loadFeatured();
      },
      error: (error: unknown) => this.error.set(describeHttpError(error)),
    });
  }

  private nextFeaturedPosition(): number {
    const positions = this.featured()
      .filter((item) => Boolean(item.isFeatured))
      .map((item) => Number(item.featuredPosition ?? 0));
    return (positions.length ? Math.max(...positions) : 0) + 1;
  }

  edit(section: HomeSection): void {
    this.editingId.set(section.id);
    this.form.controls.title.setValue(section.title);
    this.form.controls.sortOrder.setValue(section.sortOrder);
    this.form.controls.isPublished.setValue(section.isPublished);
    this.criteria.clear();
    for (const [key, value] of Object.entries(section.criteria ?? {})) {
      this.criteria.push(this.criterionGroup(key, String(value)));
    }
    this.message.set('');
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ title: '', sortOrder: 0, isPublished: false });
    this.criteria.clear();
  }

  addCriterion(): void {
    this.criteria.push(this.criterionGroup('', ''));
  }

  removeCriterion(index: number): void {
    this.criteria.removeAt(index);
  }

  togglePublished(section: HomeSection): void {
    const body: HomeSectionWrite = {
      title: section.title,
      criteria: section.criteria ?? {},
      sortOrder: section.sortOrder,
      isPublished: !section.isPublished,
    };
    this.api.updateHomeSection(section.id, body).subscribe({
      next: () => {
        this.message.set(section.isPublished ? 'Sección ocultada.' : 'Sección publicada.');
        this.load();
      },
      error: (error: unknown) => this.error.set(describeHttpError(error)),
    });
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('El título es obligatorio.');
      return;
    }
    const value = this.form.getRawValue();
    const criteria: Record<string, unknown> = {};
    for (const row of value.criteria as CriterionRow[]) {
      const key = String(row.key ?? '').trim();
      if (!key) continue;
      criteria[key] = this.parseValue(row.value);
    }
    const body: HomeSectionWrite = {
      title: String(value.title ?? '').trim(),
      criteria,
      sortOrder: Number(value.sortOrder) || 0,
      isPublished: Boolean(value.isPublished),
    };

    this.saving.set(true);
    this.error.set('');
    const request = this.editingId()
      ? this.api.updateHomeSection(this.editingId() as number, body)
      : this.api.createHomeSection(body);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.message.set(this.editingId() ? 'Sección actualizada.' : 'Sección creada.');
        this.cancelEdit();
        this.load();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(describeHttpError(error));
      },
    });
  }

  criteriaLabel(section: HomeSection): string {
    const entries = Object.entries(section.criteria ?? {});
    if (!entries.length) return 'Sin criterios';
    return entries.map(([key, value]) => `${key}: ${String(value)}`).join(' · ');
  }

  private load(): void {
    this.loading.set(true);
    this.api.listHomeSections().subscribe({
      next: ({ data }) => {
        this.sections.set(data);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(describeHttpError(error));
        this.loading.set(false);
      },
    });
  }

  private criterionGroup(key: string, value: string) {
    return this.fb.group({ key: [key], value: [value] });
  }

  private parseValue(value: string): string | number | boolean {
    const trimmed = String(value ?? '').trim();
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
    return trimmed;
  }
}

interface CriterionRow {
  key: string;
  value: string;
}
