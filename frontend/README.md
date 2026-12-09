# ServiGest — Frontend

Interfaz en React + Vite.

## Ejecutar

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`.

## Variables de entorno

Copiar `.env.example` a `.env` si la API no corre en `http://localhost:3000/api`.

## Estructura

```
src/
  api/          cliente HTTP con token y manejo de errores
  auth/         contexto de sesión, restauración y vista protegida
  components/   vistas y componentes por módulo
  hooks/        notificaciones en vivo por SSE
  services/     acceso al dashboard
  utils/        formato y reglas de presentación
```

## Estado

El frontend consume la API real para autenticación, solicitudes, catálogos, dashboard y notificaciones en vivo.

`src/data/usuarios.js` solo contiene los usuarios de demostración que se muestran en la pantalla de login.

## Usuarios de prueba

Todos con clave `1234`: `admin@servigest.ec`, `coordinador@servigest.ec`, `tecnico@servigest.ec`, `cliente@servigest.ec`.