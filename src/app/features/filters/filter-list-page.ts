import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  AdminApiService,
  describeHttpError,
} from '../../core/api/admin-api.service';
import { FilterDefinition, FilterWrite } from '../../core/models/admin.models';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <header class="page-header">
      <div>
        <h1>Filtros dinámicos</h1>
        <p>
          Administra las definiciones que el frontal público usa para filtrar
          inmuebles. La clave de un filtro es estable y no se puede cambiar al
          editar.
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
          <h2>Definiciones</h2>
          <span class="muted small">{{ filters().length }} filtros</span>
        </div>
        @if (loading()) {
          <div class="loading">Cargando filtros…</div>
        } @else if (filters().length === 0) {
          <div class="empty">No hay filtros configurados.</div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Clave</th>
                  <th>Etiqueta</th>
                  <th>Tipo</th>
                  <th>Opciones</th>
                  <th>Visible</th>
                  <th>Orden</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (filter of filters(); track filter.key) {
                  <tr>
                    <td>
                      <code>{{ filter.key }}</code>
                    </td>
                    <td>{{ filter.label }}</td>
                    <td>{{ filter.valueType }}</td>
                    <td class="muted small">
                      {{
                        filter.options?.length
                          ? filter.options?.join(', ')
                          : '—'
                      }}
                    </td>
                    <td>
                      <span class="badge" [class.off]="!filter.isPublic">
                        {{ filter.isPublic ? 'Público' : 'Oculto' }}
                      </span>
                    </td>
                    <td>{{ filter.sortOrder }}</td>
                    <td>
                      <button
                        class="btn secondary small"
                        type="button"
                        (click)="edit(filter)"
                      >
                        Editar
                      </button>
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
          <h2>{{ editingKey() ? 'Editar filtro' : 'Nuevo filtro' }}</h2>
          @if (editingKey()) {
            <button
              class="btn ghost small"
              type="button"
              (click)="cancelEdit()"
            >
              Cancelar edición
            </button>
          }
        </div>
        <div class="card-body">
          <form [formGroup]="form" (ngSubmit)="submit()" class="stack">
            <div class="form-field">
              <label for="key">Clave *</label>
              <input
                id="key"
                type="text"
                formControlName="key"
                placeholder="bedrooms"
                [readOnly]="!!editingKey()"
              />
              <span class="hint"
                >Minúsculas, números y guion bajo; debe empezar por letra.</span
              >
            </div>
            <div class="form-field">
              <label for="label">Etiqueta *</label>
              <input
                id="label"
                type="text"
                formControlName="label"
                placeholder="Dormitorios"
              />
            </div>
            <div class="form-field">
              <label for="valueType">Tipo *</label>
              <select id="valueType" formControlName="valueType">
                <option value="boolean">Booleano</option>
                <option value="number">Número</option>
                <option value="text">Texto</option>
                <option value="select">Selección</option>
              </select>
            </div>
            @if (form.controls.valueType.value === 'select') {
              <div class="form-field">
                <label for="options">Opciones</label>
                <input
                  id="options"
                  type="text"
                  formControlName="optionsText"
                  placeholder="Sí, No, Reformado"
                />
                <span class="hint"
                  >Separadas por comas. Requeridas para el tipo selección.</span
                >
              </div>
            }
            <div class="form-field">
              <label for="operators">Operadores</label>
              <input
                id="operators"
                type="text"
                formControlName="operatorsText"
                placeholder="eq, gte, lte"
              />
              <span class="hint"
                >Si se deja vacío, el backend aplica los operadores por defecto
                del tipo.</span
              >
            </div>
            <div class="form-field">
              <label for="sortOrder">Orden</label>
              <input
                id="sortOrder"
                type="number"
                min="0"
                formControlName="sortOrder"
              />
            </div>
            <div class="checkboxes">
              <label
                ><input type="checkbox" formControlName="isFilterable" />
                Filtrable</label
              >
              <label
                ><input type="checkbox" formControlName="isPublic" />
                Público</label
              >
            </div>
            <div class="actions">
              <button class="btn" type="submit" [disabled]="saving()">
                {{
                  saving()
                    ? 'Guardando…'
                    : editingKey()
                      ? 'Guardar cambios'
                      : 'Crear filtro'
                }}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  `,
})
export class FilterListPage {
  private readonly api = inject(AdminApiService);
  private readonly fb = inject(FormBuilder);

  readonly filters = signal<FilterDefinition[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly editingKey = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    key: [''],
    label: [''],
    valueType: 'boolean' as FilterDefinition['valueType'],
    optionsText: [''],
    operatorsText: [''],
    sortOrder: [0],
    isFilterable: [true],
    isPublic: [true],
  });

  constructor() {
    this.load();
  }

  edit(filter: FilterDefinition): void {
    this.editingKey.set(filter.key);
    this.form.patchValue({
      key: filter.key,
      label: filter.label,
      valueType: filter.valueType,
      optionsText: filter.options?.join(', ') ?? '',
      operatorsText: filter.operators.join(', '),
      sortOrder: filter.sortOrder,
      isFilterable: filter.isFilterable,
      isPublic: filter.isPublic,
    });
    this.message.set('');
  }

  cancelEdit(): void {
    this.editingKey.set(null);
    this.form.reset({
      key: '',
      label: '',
      valueType: 'boolean',
      optionsText: '',
      operatorsText: '',
      sortOrder: 0,
      isFilterable: true,
      isPublic: true,
    });
  }

  submit(): void {
    const value = this.form.getRawValue();
    const key = value.key.trim();
    const label = value.label.trim();
    if (!key || !label) {
      this.error.set('La clave y la etiqueta son obligatorias.');
      return;
    }
    const options =
      value.valueType === 'select'
        ? value.optionsText
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        : null;
    if (value.valueType === 'select' && options?.length === 0) {
      this.error.set('Un filtro de selección necesita al menos una opción.');
      return;
    }
    const operators = value.operatorsText.trim()
      ? value.operatorsText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : undefined;
    const body: FilterWrite = {
      key,
      label,
      valueType: value.valueType,
      options,
      operators,
      isFilterable: value.isFilterable,
      isPublic: value.isPublic,
      sortOrder: Number(value.sortOrder) || 0,
    };

    this.saving.set(true);
    this.error.set('');
    const request = this.editingKey()
      ? this.api.updateFilter(this.editingKey() as string, { ...body, key })
      : this.api.createFilter(body);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.message.set(
          this.editingKey() ? 'Filtro actualizado.' : 'Filtro creado.',
        );
        this.cancelEdit();
        this.load();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(describeHttpError(error));
      },
    });
  }

  private load(): void {
    this.loading.set(true);
    this.api.listFilters().subscribe({
      next: ({ data }) => {
        this.filters.set(data);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(describeHttpError(error));
        this.loading.set(false);
      },
    });
  }
}
