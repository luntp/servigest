# Documentación de Pruebas — Módulo de Solicitudes, Asignaciones e Historial

**Responsable:** John Taday  
**Rama:** `feat/john-solicitudes`  
**Módulo:** Gestión de solicitudes de reparación, asignación de técnicos y trazabilidad de historial (`/api/solicitudes`)

---

## 1. Ejecución de las pruebas automatizadas

Las pruebas fueron desarrolladas utilizando el runner nativo de Node.js (`node:test` y `node:assert/strict`) sin dependencias externas adicionales.

Desde el directorio `backend/`:

```bash
node --test pruebas/reglas.test.js pruebas/solicitudes.test.js