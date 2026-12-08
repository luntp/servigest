# ServiGest — Frontend

Interfaz en React + Vite.

## Ejecutar

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`.

## Estructura

```
src/
  components/   vistas y componentes por módulo
  data/         datos de prueba (se reemplazan por la API)
  utils/        permisos, plazos y formato
```

## Estado

El frontend consume autenticación y está preparado para consultar dashboard y notificaciones. Los datos de negocio de otras vistas todavía usan la maqueta local.

## Integraciones pendientes

- `GET /api/dashboard/indicadores` y `GET /api/notificaciones` aparecen en el README del repositorio, pero sus routers backend aún no están implementados. La estructura de sus respuestas debe acordarse con Damian antes de presentar datos específicos.
- No existe un endpoint SSE confirmado. También falta acordar cómo autenticará la conexión: `EventSource` nativo no permite enviar el JWT Bearer en un encabezado personalizado. El frontend no abre una conexión SSE sin ese contrato.
- El JWT de autenticación se conserva en `localStorage` para restaurar la sesión del prototipo y se valida al iniciar mediante `GET /api/auth/perfil`.
