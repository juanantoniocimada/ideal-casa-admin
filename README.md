# Ideal Casa Admin

SPA Angular 22 para el panel de administración exploratorio de Ideal Casa. Usa componentes standalone, routing y `HttpClient`, y no incluye SSR.

## Requisitos

Angular 22 requiere Node.js 22.22.3 o posterior de las ramas 24.15/26, y npm.

## Desarrollo

```bash
npm install
npm start
```

Abre `http://127.0.0.1:4302/`.

El panel consume `/api/v1/...` mediante `proxy.conf.json`, que apunta por defecto a `http://127.0.0.1:3000`. Si el backend usa otro puerto, ajusta el `target` del proxy.

Las fotos del catálogo antiguo se sirven desde `ideal-casa-source`; arranca el backend con la variable `LEGACY_MEDIA_ROOT` apuntando a esa carpeta. Sin ella, `/api/v1/media/:id` devuelve 400 y el panel muestra huecos de imagen:

```bash
cd ../ideal-casa-backend
LEGACY_MEDIA_ROOT="/ruta/a/ideal-casa-source" npm run start:prod
```

Las imágenes subidas desde el panel se guardan en `MEDIA_ROOT` (por defecto `ideal-casa-backend/media`) y también se sirven por `/api/v1/media/:id`.

## Compilación

```bash
npm run build
```

## Pantallas

- `/dashboard`: resumen del catálogo.
- `/properties`: listado administrativo con búsqueda, filtros y paginación.
- `/properties/new` y `/properties/:id/edit`: alta y edición.
- `/properties/:id`: detalle e imágenes.
- `/filters`: definiciones de filtros dinámicos.
- `/home-sections`: secciones de portada.

El backend de desarrollo debe estar arrancado para que el panel cargue datos. Los endpoints administrativos no tienen autenticación y este panel es un experimento local, no una solución de producto consolidada.
