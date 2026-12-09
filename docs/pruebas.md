# Informe de pruebas — ServiGest

Documento consolidado de pruebas del sistema completo: reglas de negocio, endpoints, seguridad, flujos de extremo a extremo, frontend y verificación responsiva.

**Responsables:** John Taday (solicitudes), Anibal Chica (seguridad), Xavier Salazar (frontend), Damián Luis (integración)
**Rama integrada:** `main`
**Última ejecución:** 33 pruebas de backend y 20 de frontend, todas correctas.

---

## 1. Alcance

| Módulo | Qué se verifica |
|---|---|
| Reglas de negocio | Plazos, transiciones, permisos, asignación y resolución obligatoria |
| Autenticación | Login, token, perfil, cambio y restablecimiento de clave |
| Autorización | 401 sin token, 403 por rol, acceso por dueño de la solicitud |
| Solicitudes | Registro, listado con filtros, detalle, estado, asignación e historial |
| Frontend | Cliente HTTP, sesión, formato de datos y transformación del dashboard |
| Interfaz | Estados de carga, error y vacío; adaptación a 1440, 1024 y 390 px |

---

## 2. Requisitos y ejecución

```bash
cd backend
npm run seed
npm run pruebas

cd ../frontend
npm test
```

Las pruebas de backend levantan la aplicación de Express en un puerto libre, usan la base real y firman sus propios tokens con `JWT_SECRET`. Las de integración crean sus propios registros y los eliminan al terminar.

---

## 3. Reglas de negocio — `backend/pruebas/reglas.test.js`

| # | Caso | Resultado esperado | Estado |
|---|---|---|---|
| 1 | Cálculo de la fecha límite según las horas de SLA | Alta suma 8 h, media 24 h | Correcto |
| 2 | Transiciones válidas | `registrada → aprobada`, `asignada → en_proceso`, `resuelta → cerrada` | Correcto |
| 3 | Transiciones inválidas o desde estados finales | `registrada → cerrada` y `cerrada → en_proceso` rechazadas | Correcto |
| 4 | Permisos por rol | Cliente solo cancela y cierra; técnico no cierra; coordinador y administrador habilitados | Correcto |
| 5 | Asignación con técnico compatible | Sin error si especialidad, disponibilidad y carga son correctas | Correcto |
| 6 | Asignación sobre solicitud cerrada o cancelada | `SOLICITUD_NO_ASIGNABLE` | Correcto |
| 7 | Especialidad distinta o carga completa | `ESPECIALIDAD_INCOMPATIBLE` o `TECNICO_SIN_CAPACIDAD` | Correcto |

---

## 4. Endpoints de solicitudes — `backend/pruebas/solicitudes.test.js`

| # | Caso | Resultado esperado | Estado |
|---|---|---|---|
| 1 | Petición sin token | 401 `TOKEN_REQUERIDO` | Correcto |
| 2 | `POST /api/solicitudes` | 201, estado `registrada`, código `SOL-AAAA-0000`, historial inicial | Correcto |
| 3 | `GET /api/solicitudes` con filtros y paginación | 200, datos del rol autenticado y metadatos | Correcto |
| 4 | `GET /api/solicitudes/:id` de otro cliente | 403 `ACCESO_DENEGADO` | Correcto |
| 5 | `POST /api/solicitudes/:id/asignaciones` | 400 si la especialidad no coincide; 201 y estado `asignada` si coincide | Correcto |
| 6 | `PATCH /api/solicitudes/:id/estado` | 409 al saltar estados; 400 sin resolución; 200 en `en_proceso`, `resuelta` y `cerrada` | Correcto |
| 7 | `GET /api/solicitudes/:id/historial` | 200 con los cinco estados en orden cronológico | Correcto |
| 8 | Paginación fuera de rango y fechas inválidas | 400 `PAGINACION_INVALIDA`, `FECHA_INVALIDA`, `RANGO_INVALIDO` | Correcto |
| 9 | Filtro por rango de fechas | 200, `meta.page`, `meta.limit` y `meta.total` correctos | Correcto |

---

## 5. Autenticación y autorización — `backend/pruebas/auth.test.js`

| # | Caso | Resultado esperado | Estado |
|---|---|---|---|
| 1 | Login con credenciales correctas | 200, token firmado y datos sin `claveHash` | Correcto |
| 2 | Clave incorrecta | 401 `CREDENCIALES_INVALIDAS` | Correcto |
| 3 | Correo inexistente | 401 `CREDENCIALES_INVALIDAS` | Correcto |
| 4 | Campos incompletos | 400 `CAMPOS_INCOMPLETOS` | Correcto |
| 5 | Perfil sin token | 401 `TOKEN_REQUERIDO` | Correcto |
| 6 | Perfil con token inválido | 401 `TOKEN_INVALIDO` | Correcto |
| 7 | Perfil con token válido | 200 con correo, rol y `clienteId` | Correcto |
| 8 | `requiereRoles` con rol permitido | Continúa al controlador | Correcto |
| 9 | `requiereRoles` con rol no permitido | 403 `ROL_NO_AUTORIZADO` | Correcto |
| 10 | `requiereRoles` sin usuario | 401 `TOKEN_REQUERIDO` | Correcto |
| 11 | Cambio de clave sin token | 401 | Correcto |
| 12 | Cambio de clave con menos de 6 caracteres | 400 `CLAVE_CORTA` | Correcto |
| 13 | Cambio de clave con la actual incorrecta | 401 `CLAVE_INCORRECTA` | Correcto |
| 14 | Cambio de clave exitoso | 200; la clave nueva funciona y la anterior deja de servir | Correcto |
| 15 | Restablecimiento por coordinador | 403 `ROL_NO_AUTORIZADO` | Correcto |
| 16 | Restablecimiento por administrador | 200, login con la clave nueva y notificación generada | Correcto |
| 17 | Restablecimiento de usuario inexistente | 404 `USUARIO_NO_ENCONTRADO` | Correcto |

---

## 6. Frontend — `frontend/pruebas/dashboard.test.js`

| Grupo | Qué se verifica |
|---|---|
| Sesión | Guardado, lectura y limpieza del token |
| Cliente HTTP | Construcción de URL, encabezados y traducción de errores |
| Formato | Etiquetas y tonos de estado y prioridad |
| Dashboard | Transformación de indicadores y datos incompletos |

Resultado: 20 pruebas correctas.

---

## 7. Flujos de extremo a extremo

### Flujo A — registro, asignación y atención

1. El cliente registra una solicitud (`POST /api/solicitudes`) → 201, estado `registrada`, historial inicial.
2. El coordinador asigna un técnico compatible (`POST /api/solicitudes/:id/asignaciones`) → 200, estado `asignada`.
3. El técnico la pasa a `en_proceso` (`PATCH /api/solicitudes/:id/estado`) → 200.
4. El técnico la marca `resuelta` con resolución → 200.
5. Evidencia: `solicitudes.test.js`, casos 2, 5 y 6.

### Flujo B — consulta, seguimiento y cierre

1. El cliente consulta el listado y el detalle de su solicitud → 200 con sus propios registros.
2. Consulta el historial → 200 con los cinco estados en orden.
3. El cliente cierra la solicitud resuelta → 200, `fechaCierre` registrada.
4. El intento de retroceder una solicitud cerrada → 409.
5. Evidencia: `solicitudes.test.js`, casos 3, 4, 6 y 7.

---

## 8. Verificación responsiva

Medida con el navegador sobre la aplicación en ejecución, comprobando que el documento no genere desplazamiento horizontal.

| Ancho | Pantalla | Resultado |
|---|---|---|
| 1344 px | Dashboard | Sin desborde; cuatro tarjetas y gráfico de evolución visibles |
| 390 px | Dashboard | Sin desborde; tarjetas en una columna y gráfico con desplazamiento interno |
| 390 px | Solicitudes | Sin desborde; la tabla se desplaza dentro de su contenedor |
| 390 px | Mi perfil | Sin desborde; el formulario de clave ocupa el ancho disponible |

El menú lateral pasa a barra horizontal por debajo de 900 px. Las tablas conservan un ancho mínimo y se desplazan horizontalmente dentro de su tarjeta. Los modales ocupan el ancho completo en pantallas angostas.

---

## 9. Defectos detectados y acciones correctivas

| # | Defecto | Causa | Acción correctiva | Estado |
|---|---|---|---|---|
| 1 | El dashboard mostraba una solicitud vencida como vigente | Prisma guarda en UTC y MySQL comparaba con `NOW()` en hora local (−5 h) | Se reemplazó por `UTC_TIMESTAMP()` en todas las comparaciones de fecha | Corregido |
| 2 | Dos implementaciones distintas del middleware de autenticación | Cada integrante creó la suya | Se unificó en `middlewares/auth.js` y se eliminó la copia | Corregido |
| 3 | Cualquier rol podía listar todos los clientes y técnicos | Los `GET` no tenían control de rol | Se restringieron a administrador y coordinador | Corregido |
| 4 | El coordinador podía crear y desactivar catálogos | Rutas con rol `EDITORES` demasiado amplio | Las escrituras de catálogos quedaron solo para administrador | Corregido |
| 5 | `npm run setup` fallaba en equipos sin permiso de base temporal | `prisma migrate dev` crea una *shadow database* | Se reemplazó por un script que crea la base y `prisma migrate deploy` | Corregido |
| 6 | Una fecha imposible (`2026-13-01`) devolvía 500 en el dashboard | La validación solo revisaba el formato, no la fecha real | Se validó la fecha completa y ahora responde 400 `FECHAS_INVALIDAS` | Corregido |
| 7 | El mensaje de error al fallar la conexión era técnico e incomprensible | Se mostraba el error crudo del driver | El script traduce el error a un mensaje en español con la variable a revisar | Corregido |
| 8 | Las claves de prueba tienen 4 caracteres y el mínimo nuevo es 6 | Los datos de demostración son anteriores a la regla | Se mantiene el seed por compatibilidad; las claves nuevas exigen 6 caracteres | Aceptado |

---

## 10. Evidencias

- Salida de `npm run pruebas` en el backend: 33 pruebas, 33 correctas, 0 fallidas.
- Salida de `npm test` en el frontend: 20 pruebas, 20 correctas, 0 fallidas.
- Historial de commits del repositorio con la corrección de cada defecto.

Capturas de la aplicación en ejecución:

| Archivo | Contenido |
|---|---|
| `docs/capturas/01_login.png` | Pantalla de acceso con los usuarios de prueba |
| `docs/capturas/02_dashboard.png` | Indicadores, filtros por fecha y evolución diaria |
| `docs/capturas/03_detalle_historial.png` | Detalle de una solicitud cerrada con historial auditado |
| `docs/capturas/04_perfil_clave.png` | Mi perfil con el cambio de clave |

Verificación responsiva medida en el navegador:

| Ancho | Resultado |
|---|---|
| 1440 px | Sin desborde; menú lateral, cuatro tarjetas y gráficos completos |
| 390 px | Sin desborde; menú horizontal, tarjetas en una columna y tablas con desplazamiento interno |

---

## 11. Conclusión

Las cinco reglas de negocio críticas, los endpoints principales, la autorización por roles, los dos flujos de extremo a extremo y la adaptación responsiva quedan cubiertos por pruebas automatizadas o por verificación directa en el navegador. Los defectos encontrados durante el desarrollo fueron corregidos y quedaron registrados con su causa y su acción correctiva.
