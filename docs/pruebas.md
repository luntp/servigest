# Documentación de Pruebas — Módulo de Solicitudes, Asignaciones e Historial

**Responsable:** John Taday
**Rama:** `feat/john-solicitudes` (integrada en `main`)
**Módulo:** Gestión de solicitudes de servicio, asignación de técnicos y trazabilidad del historial (`/api/solicitudes`)

---

## 1. Requisitos para ejecutar

- MySQL encendido y el archivo `backend/.env` configurado.
- Dependencias instaladas (`npm install` en `backend/`).
- Datos iniciales cargados:

```bash
cd backend
npm run seed
```

Las pruebas usan los usuarios del seed (`cliente@servigest.ec`, `coordinador@servigest.ec`, `tecnico@servigest.ec`) y firman sus tokens con `JWT_SECRET`.

## 2. Comando de ejecución

```bash
node --test pruebas/reglas.test.js pruebas/solicitudes.test.js
```

## 3. Reglas de negocio (`pruebas/reglas.test.js`)

| # | Caso | Resultado esperado |
|---|---|---|
| 1 | Cálculo de la fecha límite según las horas de SLA | La fecha se suma correctamente (alta 8 h, media 24 h) |
| 2 | Transiciones de estado válidas | `registrada → aprobada`, `asignada → en_proceso`, `resuelta → cerrada` permitidas |
| 3 | Transiciones inválidas o desde estados finales | `registrada → cerrada` y `cerrada → en_proceso` rechazadas |
| 4 | Permisos de cambio de estado por rol | Cliente solo cancela/cierra; técnico no cierra; coordinador y administrador habilitados |
| 5 | Asignación con técnico compatible | No lanza error si especialidad, disponibilidad y carga son correctas |
| 6 | Asignación sobre solicitud cerrada o cancelada | Devuelve `SOLICITUD_NO_ASIGNABLE` |
| 7 | Asignación con especialidad distinta o carga completa | Devuelve `ESPECIALIDAD_INCOMPATIBLE` o `TECNICO_SIN_CAPACIDAD` |

## 4. Endpoints (`pruebas/solicitudes.test.js`)

| # | Caso | Resultado esperado |
|---|---|---|
| 1 | Petición sin token | 401 `TOKEN_REQUERIDO` |
| 2 | `POST /api/solicitudes` | 201, estado `registrada`, código `SOL-AAAA-0000`, historial inicial |
| 3 | `GET /api/solicitudes` con filtros y paginación | 200, datos del cliente autenticado y metadatos |
| 4 | `GET /api/solicitudes/:id` de otro cliente | 403 `ACCESO_DENEGADO` |
| 5 | `POST /api/solicitudes/:id/asignaciones` | 400 si la especialidad no coincide; 201 y estado `asignada` si coincide |
| 6 | `PATCH /api/solicitudes/:id/estado` | 409 al saltar estados; 400 sin resolución; 200 en `en_proceso`, `resuelta` y `cerrada` |
| 7 | `GET /api/solicitudes/:id/historial` | 200 con los 5 estados en orden cronológico |
| 8 | Paginación fuera de rango y fechas inválidas | 400 `PAGINACION_INVALIDA`, `FECHA_INVALIDA`, `RANGO_INVALIDO` |
| 9 | Filtro por rango de fechas | 200, `meta.page`, `meta.limit` y `meta.total` correctos |

## 5. Resultado esperado

```
16 pruebas
16 correctas
0 fallidas
```

## 6. Notas

- Las pruebas de integración crean una solicitud de prueba y la eliminan al finalizar, sin dejar datos residuales.
- El filtro `hasta` incluye todo el día indicado.
- Los parámetros de paginación son `page` (mayor o igual a 1) y `limit` (entre 1 y 50, por defecto 10).
