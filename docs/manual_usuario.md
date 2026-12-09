# Manual de usuario — ServiGest

Guía de uso por rol: cliente, técnico, coordinador y administrador.

**Dirección de la aplicación:** `http://localhost:5173`

---

## 1. Ingreso al sistema

1. Abrir la aplicación en el navegador.
2. Escribir el correo y la clave, o usar los botones de acceso rápido de la pantalla de login (solo para pruebas).
3. Presionar **Ingresar**.

Usuarios de prueba (clave `1234`):

| Correo | Rol |
|---|---|
| `cliente@servigest.ec` | Cliente |
| `tecnico@servigest.ec` | Técnico |
| `coordinador@servigest.ec` | Coordinador |
| `admin@servigest.ec` | Administrador |

El menú lateral cambia según el rol: cada usuario solo ve las opciones que puede usar. El rol se valida en el servidor en cada operación.

Para salir, usar **Cerrar sesión** al final de **Mi perfil**.

---

## 2. Cliente

### 2.1 Registrar una solicitud

1. Entrar a **Solicitudes**.
2. Presionar **Nueva solicitud**.
3. Completar:
   - **Categoría**: tipo de servicio requerido.
   - **Prioridad**: crítica, alta, media o baja. Define el plazo de atención.
   - **Descripción**: qué falla y qué se necesita.
   - **Sede**: ubicación donde está el equipo.
   - **Equipo**: equipo o recurso afectado.
   - **Adjunto**: enlace o referencia del archivo, si corresponde.
4. Presionar **Registrar solicitud**.

El sistema asigna un código único (por ejemplo `SOL-2026-0007`), calcula la fecha límite según la prioridad y deja la solicitud en estado **Registrada**.

### 2.2 Consultar el avance

1. En **Solicitudes**, presionar **Ver** en la solicitud.
2. Revisar el estado y el historial con fecha y usuario de cada cambio.
3. Cuando el técnico la marque como **Resuelta**, aparece la solución documentada.

El cliente solo ve sus propias solicitudes.

### 2.3 Cerrar la solicitud

1. Abrir la solicitud resuelta.
2. Elegir el estado **Cerrada**.
3. Presionar **Actualizar estado**.

Una solicitud cerrada ya no puede volver atrás.

### 2.4 Notificaciones

El menú **Notificaciones** muestra los avisos de registro, asignación, cambio de estado y cierre. Se actualizan solos, sin recargar la página.

---

## 3. Técnico

El técnico solo ve las solicitudes asignadas a su cargo.

### 3.1 Iniciar el trabajo

1. Entrar a **Solicitudes**.
2. Abrir la solicitud asignada con **Ver**.
3. Elegir el estado **En proceso** y presionar **Actualizar estado**.

### 3.2 Resolver la solicitud

1. Elegir el estado **Resuelta**.
2. Escribir la **resolución**: qué se hizo y cómo quedó el equipo.
3. Presionar **Actualizar estado**.

La resolución es obligatoria: sin ella el servidor rechaza el cambio.

### 3.3 Pedir información

Si faltan datos, elegir el estado **Pendiente de información** y explicar en el comentario qué se necesita.

### 3.4 Consultar la carga

En **Mi perfil** se ve la especialidad, la disponibilidad y la carga máxima asignada.

---

## 4. Coordinador

El coordinador opera las solicitudes del día y no modifica los catálogos.

### 4.1 Asignar un técnico

1. Entrar a **Solicitudes**.
2. Abrir la solicitud en estado **Registrada** o **Aprobada**.
3. Elegir el técnico en la lista y presionar **Asignar**.

El servidor valida tres condiciones antes de aceptar:

- el técnico tiene la **especialidad** de la solicitud;
- está **disponible**;
- no superó su **carga máxima**.

Si alguna falla, se muestra el motivo y la asignación no se guarda.

### 4.2 Reasignar

Si el técnico no puede atender el caso, se asigna otro indicando el **motivo**. Queda registrado en el historial.

### 4.3 Cancelar

Una solicitud registrada o aprobada puede pasar a **Cancelada**. No se borra: queda con su historial.

### 4.4 Dashboard

**Dashboard** muestra solicitudes totales, abiertas, vencidas, próximas a vencer, cumplimiento de plazos y carga por técnico.

Los filtros **Desde** y **Hasta** recalculan todos los indicadores y la evolución diaria. **Limpiar** vuelve a la vista general.

---

## 5. Administrador

El administrador configura el sistema. Además puede operar solicitudes como el coordinador.

### 5.1 Clientes

1. Entrar a **Clientes**.
2. **Nuevo cliente** para registrar una empresa.
3. Completar nombre, RUC (13 dígitos), correo, teléfono y sede.
4. **Editar** modifica los datos y **Desactivar** quita el acceso sin borrar el historial.

El RUC no puede repetirse.

### 5.2 Técnicos

1. Entrar a **Técnicos**.
2. **Nuevo técnico** y completar nombre, correo, teléfono, especialidad, disponibilidad y carga máxima.
3. **Editar** o **Desactivar** según corresponda.

Sin técnicos activos el coordinador no puede asignar.

### 5.3 Especialidades

1. Entrar a **Especialidades**.
2. Registrar el nombre y la descripción del área técnica.

Las especialidades agrupan a los técnicos y determinan qué categorías puede elegir el cliente.

### 5.4 Parámetros de atención

Desde la configuración se ajustan las horas de cada prioridad (crítica, alta, media y baja). El plazo y el cumplimiento se calculan con estos valores en el backend, no con números fijos en el código.

### 5.5 Restablecer una clave

1. Elegir el usuario afectado.
2. Definir una clave temporal de al menos 6 caracteres.
3. El usuario recibe una notificación y puede cambiarla desde **Mi perfil**.

### 5.6 Dashboard

Igual que el coordinador, con la diferencia de que el administrador usa los indicadores para decidir sobre capacidad, plazos y cumplimiento.

---

## 6. Mi perfil

Disponible para los cuatro roles.

- Muestra nombre, correo, rol y los datos asociados (empresa para el cliente, especialidad y carga para el técnico).
- Permite **cambiar la clave**: se escribe la actual y la nueva, con un mínimo de 6 caracteres.
- Permite **cerrar sesión**.

---

## 7. Mensajes frecuentes

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| `El correo o la clave son incorrectos` | Credenciales inválidas | Revisar los datos |
| `El rol no tiene permisos para realizar esta operación` | La cuenta no puede ejecutar esa acción | Usar el rol correspondiente |
| `La solicitud cambió de estado mientras se procesaba` | Otro usuario la actualizó primero | Recargar y volver a intentar |
| `La clave actual no es correcta` | Error al cambiar la clave | Verificar la clave actual |
| `La clave nueva debe tener al menos 6 caracteres` | Clave demasiado corta | Usar una más larga |
| `No se pudo conectar con el servidor` | La API no está disponible | Avisar al administrador |

---

## 8. Flujo completo de una solicitud

```
Cliente registra
      ↓
Coordinador asigna técnico
      ↓
Técnico: en proceso
      ↓
Técnico: resuelta (con resolución)
      ↓
Cliente: cerrada
```

Cada paso queda en el historial con usuario, fecha y comentario. El historial no se edita ni se borra.
