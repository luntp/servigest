# ServiGest

Plataforma web para gestionar solicitudes de servicios técnicos: registro, asignación de técnicos, seguimiento y cierre, con historial auditado y tablero de indicadores.

**Stack:** React 19 + Vite · Node.js 20 + Express 5 · Prisma 6 · MySQL 8

```
servigest/
  frontend/   interfaz React
  backend/    API REST con Express y Prisma
  docs/       diagramas, manuales y contrato de la API
```

---

## Cómo ejecutarlo

**Requisitos:** Node.js 20.19 o superior y MySQL encendido (usuario que pueda crear bases, `root` sirve).

### 1. Backend

```bash
cd backend
npm install
copy .env.example .env
```

En Linux o Mac es `cp .env.example .env` en lugar de `copy`.

Abrir `.env` y poner el usuario y la clave de tu MySQL:

```
DATABASE_URL="mysql://root:TUCLAVE@localhost:3306/servigest_db"
DB_USER=root
DB_PASSWORD=TUCLAVE
```

Después:

```bash
npm run setup
npm run dev
```

`npm run setup` crea la base, las 10 tablas y los datos de prueba. No hay que crear nada a mano.

### 2. Frontend (otra terminal)

```bash
cd frontend
npm install
npm run dev
```

### 3. Abrir

| Qué | Dirección |
|---|---|
| Aplicación | http://localhost:5173 |
| API | http://localhost:3000/api |
| Documentación Swagger | http://localhost:3000/api-docs |
| Estado del servicio | http://localhost:3000/api/salud |

Si MySQL usa otro puerto, cambiar `3306` en las dos líneas del `.env`. Si la clave tiene `@`, `:` o `/`, escribirla codificada (`@` → `%40`).

---

## Usuarios de prueba

Todos con la clave `1234`.

| Correo | Rol |
|---|---|
| admin@servigest.ec | administrador |
| coordinador@servigest.ec | coordinador |
| tecnico@servigest.ec | técnico |
| cliente@servigest.ec | cliente |

---

## Qué hace

El **cliente** registra la solicitud, el **coordinador** asigna el técnico según especialidad, disponibilidad y carga, el **técnico** la atiende y documenta la solución, y el cliente la **cierra**. El **administrador** gestiona catálogos, plazos y revisa los indicadores.

Cada cambio de estado queda en el historial con usuario y fecha. Las notificaciones llegan sin recargar la página (SSE).

---

## Documentación

| Archivo | Contenido |
|---|---|
| `docs/arquitectura.png` | Arquitectura por capas |
| `docs/modelo_fisico.png` | Modelo físico: 10 tablas con tipos |
| `docs/modelo_logico.png` | Modelo lógico: entidades y relaciones |
| `docs/openapi.yaml` | Contrato OpenAPI 3.0.3 (24 rutas, 38 operaciones) |
| `docs/manual_tecnico.md` | Configuración, instalación y despliegue |
| `docs/manual_usuario.md` | Uso del sistema por rol |
| `docs/pruebas.md` | Informe de pruebas y defectos corregidos |
| `docs/capturas/` | Capturas de la aplicación en funcionamiento |
| `docs/base_datos.sql` | Respaldo de la base: esquema y datos |

La base también se puede importar sin Node, desde MySQL Workbench o con `mysql -u root -p < docs/base_datos.sql`.

---

## Pruebas

```bash
cd backend
npm run pruebas     # 33 pruebas

cd ../frontend
npm test            # 20 pruebas
```

---

## Si algo falla

| Mensaje | Causa | Solución |
|---|---|---|
| `P1000` o `P1001` | Clave incorrecta o MySQL apagado | Revisar `DB_PASSWORD` y `DB_PORT` |
| `Access denied for user` | La clave tiene `@`, `:` o `/` | Escribirla codificada (`@` → `%40`) |
| `P3005` | La base tiene tablas de otra versión | Borrar `servigest_db` y repetir `npm run setup` |
| `EPERM ... query_engine` | La API estaba corriendo | Detener la API y repetir `npm run setup` |

El resto de los problemas está en `docs/manual_tecnico.md`.

---

## Integrantes

| Integrante | Aportación |
|---|---|
| Damian Luis | Modelo de datos, base del backend, dashboard, integración y documentación |
| Anibal Chica | Autenticación, autorización por roles, catálogos y pruebas de seguridad |
| John Taday | Solicitudes, asignaciones, historial y pruebas de integración |
| Xavier Salazar | Frontend React, sesión, rutas protegidas y notificaciones en tiempo real |

Repositorio: https://github.com/luntp/servigest
