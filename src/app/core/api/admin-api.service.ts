import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import {
  AgencyProfile,
  AgencyWrite,
  ApiItem,
  ApiList,
  Category,
  FeaturedProperty,
  FilterDefinition,
  FilterWrite,
  HomeFeaturedText,
  HomeSection,
  HomeSectionWrite,
  Property,
  PropertyImage,
  PropertyQuery,
  PropertyWrite,
} from '../models/admin.models';

const API_BASE = '/api/v1';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);

  listProperties(query: PropertyQuery): Observable<ApiList<Property>> {
    return this.http.get<ApiList<Property>>(`${API_BASE}/admin/properties`, {
      params: this.toParams(query),
    });
  }

  getProperty(id: number): Observable<ApiItem<Property>> {
    return this.http.get<ApiItem<Property>>(
      `${API_BASE}/admin/properties/${id}`,
    );
  }

  createProperty(body: PropertyWrite): Observable<ApiItem<Property>> {
    return this.http.post<ApiItem<Property>>(
      `${API_BASE}/admin/properties`,
      body,
    );
  }

  updateProperty(
    id: number,
    body: Partial<PropertyWrite>,
  ): Observable<ApiItem<Property>> {
    // El backend valida el PATCH como una sustitución completa: los campos con
    // valor undefined rompen el update y las relaciones se reemplazan. Para no
    // perder datos enviamos siempre el inmueble actual fusionado con los cambios.
    return this.getProperty(id).pipe(
      switchMap(({ data }) =>
        this.http.patch<ApiItem<Property>>(
          `${API_BASE}/admin/properties/${id}`,
          this.toWritePayload(data, body),
        ),
      ),
    );
  }

  listCategories(): Observable<{ data: Category[] }> {
    return this.http.get<{ data: Category[] }>(`${API_BASE}/categories`);
  }

  listFilters(): Observable<{ data: FilterDefinition[] }> {
    return this.http.get<{ data: FilterDefinition[] }>(
      `${API_BASE}/admin/filters`,
    );
  }

  createFilter(body: FilterWrite): Observable<FilterDefinition> {
    return this.http.post<FilterDefinition>(`${API_BASE}/admin/filters`, body);
  }

  updateFilter(key: string, body: FilterWrite): Observable<FilterDefinition> {
    return this.http.patch<FilterDefinition>(
      `${API_BASE}/admin/filters/${key}`,
      body,
    );
  }

  listHomeSections(): Observable<{ data: HomeSection[] }> {
    return this.http.get<{ data: HomeSection[] }>(
      `${API_BASE}/admin/home-sections`,
    );
  }

  createHomeSection(body: HomeSectionWrite): Observable<HomeSection> {
    return this.http.post<HomeSection>(`${API_BASE}/admin/home-sections`, body);
  }

  updateHomeSection(
    id: number,
    body: HomeSectionWrite,
  ): Observable<HomeSection> {
    return this.http.patch<HomeSection>(
      `${API_BASE}/admin/home-sections/${id}`,
      body,
    );
  }

  getAgency(): Observable<ApiItem<AgencyProfile>> {
    return this.http.get<ApiItem<AgencyProfile>>(`${API_BASE}/admin/agency`);
  }

  getHomeFeaturedText(): Observable<ApiItem<HomeFeaturedText>> {
    return this.http.get<ApiItem<HomeFeaturedText>>(`${API_BASE}/admin/home-featured-text`);
  }

  updateHomeFeaturedText(value: string): Observable<ApiItem<HomeFeaturedText>> {
    return this.http.patch<ApiItem<HomeFeaturedText>>(`${API_BASE}/admin/home-featured-text`, { value });
  }

  listFeaturedProperties(): Observable<{ data: FeaturedProperty[] }> {
    return this.http.get<{ data: FeaturedProperty[] }>(`${API_BASE}/admin/featured-properties`);
  }

  setPropertyFeatured(id: number, isFeatured: boolean, featuredPosition: number | null): Observable<ApiItem<Property>> {
    return this.http.patch<ApiItem<Property>>(`${API_BASE}/admin/properties/${id}/featured`, { isFeatured, featuredPosition });
  }

  updateAgency(body: AgencyWrite): Observable<ApiItem<AgencyProfile>> {
    return this.http.patch<ApiItem<AgencyProfile>>(
      `${API_BASE}/admin/agency`,
      body,
    );
  }

  uploadImage(propertyId: number, file: File): Observable<PropertyImage> {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<PropertyImage>(
      `${API_BASE}/admin/properties/${propertyId}/images`,
      body,
    );
  }

  updateImage(
    propertyId: number,
    imageId: number,
    body: { position?: number; isCover?: boolean },
  ): Observable<PropertyImage> {
    return this.http.patch<PropertyImage>(
      `${API_BASE}/admin/properties/${propertyId}/images/${imageId}`,
      body,
    );
  }

  deleteImage(propertyId: number, imageId: number): Observable<unknown> {
    return this.http.delete(
      `${API_BASE}/admin/properties/${propertyId}/images/${imageId}`,
    );
  }

  private toWritePayload(
    data: Property,
    changes: Partial<PropertyWrite>,
  ): PropertyWrite {
    const payload: PropertyWrite = {
      title: data.title,
      sourceReference: data.reference ?? null,
      shortDescription: data.shortDescriptionOriginal ?? null,
      description: data.descriptionOriginal ?? null,
      slug: data.slug ?? null,
      propertyType: data.propertyType ?? null,
      operation: data.operation ?? null,
      locality: data.locality ?? null,
      price: data.price ?? null,
      active: data.active,
      builtAreaM2: data.builtAreaM2 ?? null,
      plotAreaM2: data.plotAreaM2 ?? null,
      categories: (data.categories ?? []).map((category) => category.id),
      features: (data.features ?? []).map((feature) => ({
        nameOriginal: feature.originalName,
        valueOriginal: feature.originalValue,
        normalizedKey: feature.key ?? null,
        valueNumber:
          typeof feature.value === 'number'
            ? feature.value
            : typeof feature.valueNumber === 'number'
              ? feature.valueNumber
              : null,
        valueBoolean:
          typeof feature.value === 'boolean'
            ? feature.value
            : typeof feature.valueBoolean === 'boolean'
              ? feature.valueBoolean
              : null,
        valueUnit: feature.unit ?? null,
      })),
    };
    return { ...payload, ...changes };
  }

  private toParams(query: PropertyQuery): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === '') continue;
      params = params.set(key, String(value));
    }
    return params;
  }
}

export function describeHttpError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No se pudo conectar con la API. Comprueba que el backend esté arrancado y el proxy configurado.';
    }
    const message = error.error?.message;
    if (Array.isArray(message)) return message.join('. ');
    if (typeof message === 'string' && message.trim()) return message;
    if (typeof error.error === 'string' && error.error.trim())
      return error.error;
    return `Error ${error.status}: ${error.statusText || 'respuesta no válida'}.`;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Ha ocurrido un error inesperado.';
}
