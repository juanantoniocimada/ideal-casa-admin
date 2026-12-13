import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  AdminApiService,
  describeHttpError,
} from '../../core/api/admin-api.service';
import { Pagination, Property } from '../../core/models/admin.models';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe],
  template: `
    <header class="page-header">
      <div>
        <h1>Inmuebles</h1>
        <p>
          Consulta el catálogo administrativo, incluidos los inmuebles
          inactivos, y accede a su detalle o edición.
        </p>
      </div>
      <div class="actions">
        <a class="btn" routerLink="/properties/new">Nuevo inmueble</a>
      </div>
    </header>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }
    @if (message()) {
      <div class="alert success">{{ message() }}</div>
    }

    <section class="card" style="margin-bottom: 1.25rem">
      <div class="card-title"><h2>Búsqueda y filtros</h2></div>
      <div class="card-body">
        <form [formGroup]="filters" (ngSubmit)="applyFilters()" class="filters">
          <div class="form-field">
            <label for="q">Buscar</label>
            <input
              id="q"
              type="search"
              formControlName="q"
              placeholder="Título, referencia o descripción"
            />
          </div>
          <div class="form-field">
            <label for="reference">Referencia</label>
            <input
              id="reference"
              type="text"
              formControlName="reference"
              placeholder="Ej. 13302"
            />
          </div>
          <div class="form-field">
            <label for="locality">Localidad</label>
            <input
              id="locality"
              type="text"
              formControlName="locality"
              placeholder="Ej. Ronda"
            />
          </div>
          <div class="form-field">
            <label for="propertyType">Tipo</label>
            <select
              id="propertyType"
              formControlName="propertyType"
              (change)="applyFilters()"
            >
              <option value="">Todos</option>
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
            <select
              id="operation"
              formControlName="operation"
              (change)="applyFilters()"
            >
              <option value="">Todas</option>
              <option value="venta">Venta</option>
              <option value="alquiler">Alquiler</option>
            </select>
          </div>
          <div class="form-field">
            <label for="active">Estado</label>
            <select
              id="active"
              formControlName="active"
              (change)="applyFilters()"
            >
              <option value="all">Todos</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
          </div>
          <div class="form-field">
            <label for="sortBy">Ordenar por</label>
            <select
              id="sortBy"
              formControlName="sortBy"
              (change)="applyFilters()"
            >
              <option value="reference">Referencia</option>
              <option value="title">Título</option>
              <option value="price">Precio</option>
            </select>
          </div>
          <div class="form-field">
            <label for="direction">Dirección</label>
            <select
              id="direction"
              formControlName="direction"
              (change)="applyFilters()"
            >
              <option value="asc">Ascendente</option>
              <option value="desc">Descendente</option>
            </select>
          </div>
          <div class="form-field">
            <label for="pageSize">Por página</label>
            <select
              id="pageSize"
              formControlName="pageSize"
              (change)="applyFilters()"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
          <div class="actions">
            <button class="btn" type="submit">Aplicar</button>
            <button
              class="btn secondary"
              type="button"
              (click)="resetFilters()"
            >
              Limpiar
            </button>
          </div>
        </form>
      </div>
    </section>

    <section class="card">
      <div class="card-title">
        <h2>Catálogo</h2>
        <span class="muted small">{{ totalLabel() }}</span>
      </div>

      @if (loading()) {
        <div class="loading">Cargando inmuebles…</div>
      } @else if (properties().length === 0) {
        <div class="empty">No hay inmuebles que coincidan con los filtros.</div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Portada</th>
                <th>Referencia</th>
                <th>Título</th>
                <th>Localidad</th>
                <th>Tipo / operación</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (property of properties(); track property.id) {
                <tr>
                  <td>
                    @if (property.coverImage) {
                      <img
                        class="thumb"
                        [src]="property.coverImage.url"
                        [alt]="property.title"
                        loading="lazy"
                      />
                    } @else {
                      <span class="thumb" aria-hidden="true"></span>
                    }
                  </td>
                  <td>
                    <strong>{{ property.reference || '—' }}</strong>
                  </td>
                  <td>
                    <a [routerLink]="['/properties', property.id]">{{
                      property.title || 'Sin título'
                    }}</a>
                  </td>
                  <td>{{ property.locality || '—' }}</td>
                  <td>
                    {{ property.propertyType || '—' }}
                    <span class="muted small"
                      >/ {{ property.operation || '—' }}</span
                    >
                  </td>
                  <td>
                    {{
                      property.price === null
                        ? '—'
                        : (property.price | number: '1.0-0') + ' €'
                    }}
                  </td>
                  <td>
                    <span class="badge" [class.off]="!property.active">
                      {{ property.active ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td>
                    <div class="inline-actions">
                      <a
                        class="btn secondary small"
                        [routerLink]="['/properties', property.id]"
                        >Ver</a
                      >
                      <a
                        class="btn secondary small"
                        [routerLink]="['/properties', property.id, 'edit']"
                        >Editar</a
                      >
                      <button
                        class="btn small"
                        [class.danger]="property.active"
                        [class.secondary]="!property.active"
                        type="button"
                        (click)="askToggle(property)"
                      >
                        {{ property.active ? 'Desactivar' : 'Reactivar' }}
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (pagination(); as page) {
          <div class="pagination">
            <span>
              Página {{ page.page }} de {{ page.pageCount || 1 }} ·
              {{ page.total }} inmuebles
            </span>
            <div class="pagination-controls">
              <button
                type="button"
                [disabled]="page.page <= 1"
                (click)="goTo(page.page - 1)"
              >
                ‹ Anterior
              </button>
              @for (number of visiblePages(); track number) {
                <button
                  type="button"
                  [class.active]="number === page.page"
                  (click)="goTo(number)"
                >
                  {{ number }}
                </button>
              }
              <button
                type="button"
                [disabled]="page.page >= page.pageCount"
                (click)="goTo(page.page + 1)"
              >
                Siguiente ›
              </button>
            </div>
          </div>
        }
      }
    </section>

    @if (pendingToggle(); as property) {
      <div class="modal-backdrop" (click)="cancelToggle()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h3>
            {{ property.active ? 'Desactivar inmueble' : 'Reactivar inmueble' }}
          </h3>
          <p class="muted">
            @if (property.active) {
              El inmueble dejará de mostrarse en el frontal público, pero podrá
              reactivarse más adelante. No se borrará definitivamente.
            } @else {
              El inmueble volverá a mostrarse en el frontal público.
            }
          </p>
          <p>
            <strong>{{ property.reference }} · {{ property.title }}</strong>
          </p>
          <div class="modal-actions">
            <button
              class="btn secondary"
              type="button"
              (click)="cancelToggle()"
            >
              Cancelar
            </button>
            <button
              class="btn"
              [class.danger]="property.active"
              type="button"
              (click)="confirmToggle()"
            >
              {{ property.active ? 'Desactivar' : 'Reactivar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class PropertyListPage {
  private readonly api = inject(AdminApiService);
  private readonly fb = inject(FormBuilder);

  readonly filters = this.fb.nonNullable.group({
    q: '',
    reference: '',
    locality: '',
    propertyType: '',
    operation: '',
    active: 'all',
    sortBy: 'reference' as 'reference' | 'title' | 'price',
    direction: 'asc' as 'asc' | 'desc',
    pageSize: '25',
  });

  readonly properties = signal<Property[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly message = signal('');
  readonly pendingToggle = signal<Property | null>(null);
  private lastRequest = 0;

  readonly totalLabel = computed(() => {
    const page = this.pagination();
    return page ? `${page.total} resultados` : '';
  });

  readonly visiblePages = computed(() => {
    const page = this.pagination();
    if (!page) return [];
    const start = Math.max(1, page.page - 2);
    const end = Math.min(page.pageCount, start + 4);
    const pages: number[] = [];
    for (let number = start; number <= end; number += 1) pages.push(number);
    return pages;
  });

  constructor() {
    this.load(1);
  }

  applyFilters(): void {
    this.message.set('');
    this.load(1);
  }

  resetFilters(): void {
    this.filters.reset();
    this.load(1);
  }

  goTo(page: number): void {
    const current = this.pagination();
    if (!current) return;
    const target = Math.min(Math.max(1, page), current.pageCount || 1);
    if (target !== current.page) this.load(target);
  }

  askToggle(property: Property): void {
    this.pendingToggle.set(property);
  }

  cancelToggle(): void {
    this.pendingToggle.set(null);
  }

  confirmToggle(): void {
    const property = this.pendingToggle();
    if (!property) return;
    this.pendingToggle.set(null);
    this.api
      .updateProperty(property.id, { active: !property.active })
      .subscribe({
        next: () => {
          this.message.set(
            property.active
              ? `Inmueble ${property.reference} desactivado. Puede reactivarse desde el filtro de estado.`
              : `Inmueble ${property.reference} reactivado.`,
          );
          this.load(this.pagination()?.page ?? 1);
        },
        error: (error: unknown) => this.error.set(describeHttpError(error)),
      });
  }

  private load(page: number): void {
    const value = this.filters.getRawValue();
    const request = ++this.lastRequest;
    this.loading.set(true);
    this.error.set('');
    this.api
      .listProperties({
        page,
        pageSize: Number(value.pageSize),
        q: value.q.trim() || undefined,
        reference: value.reference.trim() || undefined,
        locality: value.locality.trim() || undefined,
        propertyType: value.propertyType || undefined,
        operation: value.operation || undefined,
        active: value.active === 'all' ? undefined : value.active === 'true',
        sortBy: value.sortBy,
        direction: value.direction,
      })
      .subscribe({
        next: (response) => {
          // Los cambios rápidos de filtros lanzan varias peticiones; solo la
          // última debe actualizar la tabla para no mostrar resultados viejos.
          if (request !== this.lastRequest) return;
          this.properties.set(response.data);
          this.pagination.set(response.pagination);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          if (request !== this.lastRequest) return;
          this.error.set(describeHttpError(error));
          this.loading.set(false);
        },
      });
  }
}
