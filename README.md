# ServiGest

Plataforma web para la gestión de solicitudes de servicios técnicos, asignación de recursos y seguimiento operativo.

## Estructura

```
servigest/
  frontend/   Interfaz React (Vite)
  backend/    API REST (Node.js + Express + Prisma)
```

## Integrantes

| Integrante | Responsabilidad |
|---|---|
| Damian Luis | Frontend, manual de usuario y video |
| Anibal Chica | Base de datos, autenticación y deploy |
| John Taday | Solicitudes, asignaciones e historial |
| Xavier Salazar | Dashboard, notificaciones en tiempo real e integración |

## Requisitos

- Node.js 20 o superior
- MySQL 8 o MariaDB 10.6 o superior

## Backend

```bash
cd backend
npm install
```

Copiar `.env.example` a `.env` y completar la conexión a MySQL. Después:

```bash
npm run setup
npm run dev
```

- API: `http://localhost:3000/api`
- Estado del servicio: `GET /api/salud`

`npm run setup` crea la base si no existe, aplica la migración y carga los datos iniciales.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`.

## Usuarios de prueba

Todos usan la clave `1234`.

| Correo | Rol |
|---|---|
| admin@servigest.ec | administrador |
| coordinador@servigest.ec | coordinador |
| tecnico@servigest.ec | técnico |
| cliente@servigest.ec | cliente |

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/solicitudes | Listado paginado y filtrado |
| POST | /api/solicitudes | Registrar solicitud |
| GET | /api/solicitudes/:id | Detalle de la solicitud |
| PATCH | /api/solicitudes/:id/estado | Cambiar estado |
| POST | /api/solicitudes/:id/asignaciones | Asignar técnico |
| GET | /api/solicitudes/:id/historial | Historial de cambios |
| GET | /api/dashboard/indicadores | Métricas del tablero |
| GET | /api/notificaciones | Notificaciones del usuario |
| PATCH | /api/notificaciones/:id/leida | Marcar notificación como leída |
| GET | /api/notificaciones/stream | Notificaciones en vivo por SSE (token en `?token=`) |

Catálogos: `GET/POST/PUT/DELETE` en `/api/clientes`, `/api/tecnicos`, `/api/especialidades`, `/api/categorias` y `/api/parametros`. Los GET de clientes y técnicos requieren rol administrador o coordinador; las escrituras de catálogos y parámetros, solo administrador. Las actualizaciones usan `PUT`.

Parámetros de `GET /api/solicitudes`: `page` (mayor o igual a 1), `limit` (1 a 50, por defecto 10), `estado`, `prioridad`, `clienteId`, `tecnicoId`, `desde`, `hasta`, `busqueda` y `sede`.

Cuerpo de `POST /api/solicitudes`: `{ categoriaId, prioridad, descripcion, sede, equipo, adjunto? }`. Si la crea un administrador o coordinador debe incluir `clienteId`; si la crea un cliente, se toma de su usuario.

Las respuestas exitosas usan `{ success, data, meta, message }` y los errores `{ error: { code, message } }`.

## Estado

Aplicación integrada: autenticación con JWT, catálogos, solicitudes con asignación e historial, dashboard calculado con `mysql2` y notificaciones en vivo por SSE. El frontend consume la API real.
