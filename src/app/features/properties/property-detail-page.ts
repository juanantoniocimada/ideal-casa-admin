import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AdminApiService,
  describeHttpError,
} from '../../core/api/admin-api.service';
import { Property, PropertyImage } from '../../core/models/admin.models';
import { stripHtml } from '../../core/text/html-text';

@Component({
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <header class="page-header">
      <div>
        <a class="muted small" routerLink="/properties">← Volver a inmuebles</a>
        <h1>Detalle del inmueble</h1>
        @if (property(); as item) {
          <p>{{ item.reference }} · {{ item.title }}</p>
        }
      </div>
      @if (property(); as item) {
        <div class="actions">
          <a
            class="btn secondary"
            [routerLink]="['/properties', item.id, 'edit']"
            >Editar</a
          >
          <button
            class="btn"
            [class.danger]="item.active"
            [class.secondary]="!item.active"
            type="button"
            (click)="toggleActive()"
          >
            {{ item.active ? 'Desactivar inmueble' : 'Reactivar inmueble' }}
          </button>
        </div>
      }
    </header>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }
    @if (message()) {
      <div class="alert success">{{ message() }}</div>
    }

    @if (loading()) {
      <div class="card loading">Cargando inmueble…</div>
    } @else if (property(); as item) {
      <div class="grid-2">
        <div class="stack">
          <section class="card">
            <div class="card-title">
              <h2>Datos administrativos</h2>
              <span class="badge" [class.off]="!item.active">{{
                item.active ? 'Activo' : 'Inactivo'
              }}</span>
            </div>
            <div class="card-body">
              <dl class="detail-list">
                <div>
                  <dt>Referencia</dt>
                  <dd>{{ item.reference || '—' }}</dd>
                </div>
                <div>
                  <dt>ID interno</dt>
                  <dd>{{ item.id }}</dd>
                </div>
                <div>
                  <dt>Tipo</dt>
                  <dd>{{ item.propertyType || '—' }}</dd>
                </div>
                <div>
                  <dt>Operación</dt>
                  <dd>{{ item.operation || '—' }}</dd>
                </div>
                <div>
                  <dt>Localidad</dt>
                  <dd>{{ item.locality || '—' }}</dd>
                </div>
                <div>
                  <dt>Precio</dt>
                  <dd>
                    {{
                      item.price === null
                        ? '—'
                        : (item.price | number: '1.0-0') + ' €'
                    }}
                  </dd>
                </div>
                <div>
                  <dt>Superficie construida</dt>
                  <dd>{{ item.builtAreaM2 ?? '—' }} m²</dd>
                </div>
                <div>
                  <dt>Superficie parcela</dt>
                  <dd>{{ item.plotAreaM2 ?? '—' }} m²</dd>
                </div>
                <div>
                  <dt>Slug</dt>
                  <dd>{{ item.slug || '—' }}</dd>
                </div>
              </dl>

              <div style="margin-top: 1.1rem">
                <h3 class="small muted" style="text-transform: uppercase">
                  Categorías
                </h3>
                @if (item.categories?.length) {
                  <div class="chips">
                    @for (category of item.categories; track category.id) {
                      <span class="chip">{{ category.name }}</span>
                    }
                  </div>
                } @else {
                  <p class="muted small">Sin categorías asociadas.</p>
                }
              </div>
            </div>
          </section>

          <section class="card">
            <div class="card-title"><h2>Descripciones</h2></div>
            <div class="card-body stack">
              <div>
                <h3 class="small muted" style="text-transform: uppercase">
                  Descripción corta
                </h3>
                <p class="muted">
                  {{
                    stripHtml(item.shortDescriptionOriginal) ||
                      'Sin descripción corta.'
                  }}
                </p>
              </div>
              <div>
                <h3 class="small muted" style="text-transform: uppercase">
                  Descripción
                </h3>
                <p class="muted">
                  {{
                    stripHtml(item.descriptionOriginal) || 'Sin descripción.'
                  }}
                </p>
              </div>
            </div>
          </section>

          <section class="card">
            <div class="card-title"><h2>Características</h2></div>
            <div class="card-body">
              @if (item.features?.length) {
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Nombre original</th>
                        <th>Valor</th>
                        <th>Clave</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (
                        feature of item.features;
                        track feature.id ?? feature.originalName
                      ) {
                        <tr>
                          <td>{{ feature.originalName }}</td>
                          <td>{{ feature.originalValue }}</td>
                          <td class="muted">{{ feature.key || '—' }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              } @else {
                <p class="muted small">Sin características registradas.</p>
              }
            </div>
          </section>
        </div>

        <section class="card">
          <div class="card-title">
            <h2>Imágenes</h2>
            <span class="muted small"
              >{{ item.images?.length ?? 0 }} imágenes</span
            >
          </div>
          <div class="card-body stack">
            <div class="form-field">
              <label for="image-file">Subir imagen</label>
              <input
                id="image-file"
                type="file"
                accept="image/*"
                [disabled]="uploading()"
                (change)="uploadImage($event)"
              />
              @if (uploading()) {
                <span class="hint">Subiendo imagen…</span>
              }
            </div>

            @if (item.images?.length) {
              <div class="image-grid">
                @for (image of item.images; track image.id) {
                  <article class="image-card">
                    <img
                      [src]="image.url"
                      [alt]="'Imagen ' + image.position"
                      loading="lazy"
                    />
                    @if (image.isCover) {
                      <span class="badge cover-flag">Portada</span>
                    }
                    <div class="image-meta">
                      <button
                        class="btn secondary small"
                        type="button"
                        (click)="setCover(image)"
                      >
                        Portada
                      </button>
                      <button
                        class="btn secondary small"
                        type="button"
                        (click)="move(image, -1)"
                      >
                        ←
                      </button>
                      <button
                        class="btn secondary small"
                        type="button"
                        (click)="move(image, 1)"
                      >
                        →
                      </button>
                      <button
                        class="btn danger small"
                        type="button"
                        (click)="removeImage(image)"
                      >
                        Eliminar
                      </button>
                    </div>
                  </article>
                }
              </div>
            } @else {
              <p class="muted small">Sin imágenes asociadas.</p>
            }

            <p class="hint">
              Al eliminar una imagen legacy solo se retira su relación; el
              archivo de origen se conserva. Las imágenes subidas desde el panel
              sí se eliminan del almacenamiento administrado.
            </p>
          </div>
        </section>
      </div>
    }
  `,
})
export class PropertyDetailPage {
  private readonly api = inject(AdminApiService);
  private readonly route = inject(ActivatedRoute);

  readonly property = signal<Property | null>(null);
  readonly loading = signal(true);
  readonly uploading = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly stripHtml = stripHtml;

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id)) {
      this.error.set('ID de inmueble no válido.');
      this.loading.set(false);
      return;
    }
    this.load(id);
  }

  toggleActive(): void {
    const item = this.property();
    if (!item) return;
    const action = item.active ? 'desactivar' : 'reactivar';
    if (!window.confirm(`¿Quieres ${action} el inmueble ${item.reference}?`))
      return;
    this.api.updateProperty(item.id, { active: !item.active }).subscribe({
      next: (response) => {
        this.property.set({ ...item, ...response.data });
        this.message.set(
          item.active
            ? 'Inmueble desactivado. Se ha ocultado del frontal público y puede reactivarse.'
            : 'Inmueble reactivado.',
        );
      },
      error: (error: unknown) => this.error.set(describeHttpError(error)),
    });
  }

  uploadImage(event: Event): void {
    const item = this.property();
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!item || !file) return;
    this.uploading.set(true);
    this.error.set('');
    this.api.uploadImage(item.id, file).subscribe({
      next: () => {
        input.value = '';
        this.uploading.set(false);
        this.message.set('Imagen subida.');
        this.load(item.id);
      },
      error: (error: unknown) => {
        this.uploading.set(false);
        this.error.set(describeHttpError(error));
      },
    });
  }

  setCover(image: PropertyImage): void {
    const item = this.property();
    if (!item) return;
    this.api.updateImage(item.id, image.id, { isCover: true }).subscribe({
      next: () => {
        this.message.set('Imagen marcada como portada.');
        this.load(item.id);
      },
      error: (error: unknown) => this.error.set(describeHttpError(error)),
    });
  }

  move(image: PropertyImage, delta: number): void {
    const item = this.property();
    if (!item) return;
    const position = Math.max(1, image.position + delta);
    if (position === image.position) return;
    this.api.updateImage(item.id, image.id, { position }).subscribe({
      next: () => this.load(item.id),
      error: (error: unknown) => this.error.set(describeHttpError(error)),
    });
  }

  removeImage(image: PropertyImage): void {
    const item = this.property();
    if (!item) return;
    if (!window.confirm('¿Eliminar esta imagen del inmueble?')) return;
    this.api.deleteImage(item.id, image.id).subscribe({
      next: () => {
        this.message.set('Imagen eliminada.');
        this.load(item.id);
      },
      error: (error: unknown) => this.error.set(describeHttpError(error)),
    });
  }

  private load(id: number): void {
    this.loading.set(true);
    this.api.getProperty(id).subscribe({
      next: (response) => {
        this.property.set(response.data);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(describeHttpError(error));
        this.loading.set(false);
      },
    });
  }
}
