import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AdminApiService, describeHttpError } from './admin-api.service';

describe('AdminApiService', () => {
  let api: AdminApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(AdminApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envía el listado con filtros y paginación como parámetros', () => {
    api
      .listProperties({ q: 'Ronda', active: false, page: 2, pageSize: 25 })
      .subscribe();

    const req = http.expectOne(
      (request) =>
        request.url === '/api/v1/admin/properties' &&
        request.params.get('q') === 'Ronda',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('Ronda');
    expect(req.request.params.get('active')).toBe('false');
    expect(req.request.params.get('page')).toBe('2');
    req.flush({
      data: [],
      pagination: { page: 2, pageSize: 25, total: 0, pageCount: 0 },
    });
  });

  it('fusiona el inmueble actual antes de un PATCH parcial', () => {
    const detail = {
      data: {
        id: 7,
        reference: 'R7',
        title: 'Piso de prueba',
        slug: 'piso-de-prueba',
        propertyType: 'piso',
        operation: 'venta',
        locality: 'Ronda',
        price: 100000,
        active: true,
        builtAreaM2: 80,
        plotAreaM2: null,
        shortDescriptionOriginal: '<p>Corta</p>',
        descriptionOriginal: '<p>Larga</p>',
        categories: [{ id: 3, name: 'Comprar piso en Ronda', slug: 'x' }],
        features: [
          {
            id: 1,
            key: 'bedrooms',
            value: 3,
            originalName: 'Dormitorios',
            originalValue: '3',
            unit: null,
          },
        ],
        images: [],
      },
    };
    const received: unknown[] = [];

    api
      .updateProperty(7, { active: false })
      .subscribe((response) => received.push(response));

    const get = http.expectOne('/api/v1/admin/properties/7');
    expect(get.request.method).toBe('GET');
    get.flush(detail);

    const patch = http.expectOne('/api/v1/admin/properties/7');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({
      title: 'Piso de prueba',
      sourceReference: 'R7',
      shortDescription: '<p>Corta</p>',
      description: '<p>Larga</p>',
      slug: 'piso-de-prueba',
      propertyType: 'piso',
      operation: 'venta',
      locality: 'Ronda',
      price: 100000,
      active: false,
      builtAreaM2: 80,
      plotAreaM2: null,
      categories: [3],
      features: [
        {
          nameOriginal: 'Dormitorios',
          valueOriginal: '3',
          normalizedKey: 'bedrooms',
          valueNumber: 3,
          valueBoolean: null,
          valueUnit: null,
        },
      ],
    });
    patch.flush({ data: { ...detail.data, active: false } });
    expect(received.length).toBe(1);
  });
});

describe('describeHttpError', () => {
  it('explica un fallo de conexión', () => {
    const error = new HttpErrorResponse({ status: 0 });
    expect(describeHttpError(error)).toContain('No se pudo conectar');
  });

  it('muestra el mensaje del backend', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { message: 'categories debe ser una lista.' },
    });
    expect(describeHttpError(error)).toBe('categories debe ser una lista.');
  });
});
