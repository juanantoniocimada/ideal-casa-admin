import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  AdminApiService,
  describeHttpError,
} from '../../core/api/admin-api.service';

@Component({
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <header class="page-header">
      <div>
        <h1>Dashboard</h1>
        <p>
          Resumen del catálogo y accesos rápidos a las operaciones
          administrativas.
        </p>
      </div>
      <div class="actions">
        <a class="btn" routerLink="/properties/new">Nuevo inmueble</a>
      </div>
    </header>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="card loading">Cargando resumen…</div>
    } @else {
      <section class="stats-grid" aria-label="Resumen del catálogo">
        <article class="card stat">
          <span>Inmuebles</span>
          <strong>{{ total() | number }}</strong>
          <small>incluidos inactivos</small>
        </article>
        <article class="card stat">
          <span>Activos</span>
          <strong>{{ active() | number }}</strong>
          <small>visibles en el frontal</small>
        </article>
        <article class="card stat">
          <span>Inactivos</span>
          <strong>{{ inactive() | number }}</strong>
          <small>ocultos del frontal</small>
        </article>
        <article class="card stat">
          <span>Filtros</span>
          <strong>{{ filterCount() | number }}</strong>
          <small>definiciones configuradas</small>
        </article>
        <article class="card stat">
          <span>Portada</span>
          <strong>{{ sectionCount() | number }}</strong>
          <small>secciones del inicio</small>
        </article>
      </section>

      <section class="quick-links" aria-label="Accesos rápidos">
        <a class="quick-link" routerLink="/properties">
          <strong>Gestionar inmuebles</strong>
          <span
            >Buscar, filtrar, consultar el detalle y editar el catálogo.</span
          >
        </a>
        <a class="quick-link" routerLink="/filters">
          <strong>Filtros dinámicos</strong>
          <span
            >Crear y modificar las definiciones que usa el frontal
            público.</span
          >
        </a>
        <a class="quick-link" routerLink="/home-sections">
          <strong>Secciones de portada</strong>
          <span>Ordenar y publicar los bloques del inicio.</span>
        </a>
        <a class="quick-link" routerLink="/agency">
          <strong>Datos de la inmobiliaria</strong>
          <span>Dirección, teléfono, email y horario visibles en la home.</span>
        </a>
      </section>

      <section class="card" style="margin-top: 1.25rem">
        <div class="card-title"><h2>Entorno</h2></div>
        <div class="card-body">
          <p class="muted" style="margin-bottom: 0">
            Panel exploratorio conectado a la API local de Ideal Casa. La
            autenticación, los roles y la consolidación como producto definitivo
            están fuera del alcance de este intent.
          </p>
        </div>
      </section>
    }
  `,
})
export class DashboardPage {
  private readonly api = inject(AdminApiService);

  readonly loading = signal(true);
  readonly error = signal('');
  readonly total = signal(0);
  readonly active = signal(0);
  readonly inactive = signal(0);
  readonly filterCount = signal(0);
  readonly sectionCount = signal(0);

  constructor() {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      all: this.api.listProperties({ page: 1, pageSize: 1 }),
      active: this.api.listProperties({ page: 1, pageSize: 1, active: true }),
      filters: this.api.listFilters(),
      sections: this.api.listHomeSections(),
    }).subscribe({
      next: ({ all, active, filters, sections }) => {
        this.total.set(all.pagination.total);
        this.active.set(active.pagination.total);
        this.inactive.set(all.pagination.total - active.pagination.total);
        this.filterCount.set(filters.data.length);
        this.sectionCount.set(sections.data.length);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(describeHttpError(error));
        this.loading.set(false);
      },
    });
  }
}
