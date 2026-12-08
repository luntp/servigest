import { useState } from "react"
import "./App.css"
import "./components/ui/ui.css"
import Sidebar from "./components/layout/Sidebar.jsx"
import Header from "./components/layout/Header.jsx"
import Dashboard from "./components/dashboard/Dashboard.jsx"
import ListaSolicitudes from "./components/solicitudes/ListaSolicitudes.jsx"
import ListaClientes from "./components/clientes/ListaClientes.jsx"
import ListaTecnicos from "./components/tecnicos/ListaTecnicos.jsx"
import ListaEspecialidades from "./components/catalogos/ListaEspecialidades.jsx"
import PanelNotificaciones from "./components/notificaciones/PanelNotificaciones.jsx"
import MiPerfil from "./components/perfil/MiPerfil.jsx"
import EmptyState from "./components/ui/EmptyState.jsx"
import { usuariosIniciales } from "./data/usuarios.js"
import { clientesIniciales } from "./data/clientes.js"
import { especialidadesIniciales } from "./data/especialidades.js"
import { tecnicosIniciales } from "./data/tecnicos.js"
import { solicitudesIniciales } from "./data/solicitudes.js"
import { historialInicial } from "./data/historial.js"
import { notificacionesIniciales } from "./data/notificaciones.js"
import { hoyISO, etiquetaEstado } from "./utils/formato.js"
import { calcularFechaLimite, ESTADOS_ACTIVOS, TRANSICIONES } from "./utils/plazos.js"
import { puedeVer } from "./utils/permisos.js"
import { useAuth } from "./auth/AuthContextValue.js"
import RutaProtegida from "./auth/RutaProtegida.jsx"

function App() {
  const auth = useAuth()
  const usuarios = usuariosIniciales
  const [clientes, setClientes] = useState(clientesIniciales)
  const [especialidades, setEspecialidades] = useState(especialidadesIniciales)
  const [tecnicos, setTecnicos] = useState(tecnicosIniciales)
  const [solicitudes, setSolicitudes] = useState(solicitudesIniciales)
  const [historial, setHistorial] = useState(historialInicial)
  const [notificaciones, setNotificaciones] = useState(notificacionesIniciales)
  const usuarioActivo = auth.usuario
  const [vista, setVista] = useState("dashboard")

  const nombreEspecialidad = (id) => {
    const especialidad = especialidades.find((item) => item.id === Number(id))
    return especialidad ? especialidad.nombre : "Sin especialidad"
  }

  const agregarHistorial = (solicitudId, estadoAnterior, estadoNuevo, comentario) => {
    setHistorial((prev) => {
      const siguiente = prev.length ? Math.max(...prev.map((item) => item.id)) + 1 : 1
      return [
        ...prev,
        {
          id: siguiente,
          solicitudId,
          estadoAnterior,
          estadoNuevo,
          usuarioId: usuarioActivo ? usuarioActivo.id : 0,
          fecha: hoyISO(),
          comentario,
        },
      ]
    })
  }

  const notificar = (destinatarios, solicitudId, mensaje) => {
    if (!destinatarios.length) return
    setNotificaciones((prev) => {
      const inicio = prev.length ? Math.max(...prev.map((item) => item.id)) + 1 : 1
      const nuevas = destinatarios.map((usuario, indice) => ({
        id: inicio + indice,
        usuarioId: usuario.id,
        solicitudId,
        mensaje,
        leida: false,
        fecha: hoyISO(),
      }))
      return [...prev, ...nuevas]
    })
  }

  const destinatariosCoordinacion = () =>
    usuarios.filter(
      (usuario) => usuario.rol === "administrador" || usuario.rol === "coordinador"
    )

  const iniciarSesion = async (correo, clave) => {
    const resultado = await auth.iniciarSesion(correo, clave)
    if (!resultado.ok) return resultado

    const usuario = resultado.usuario
    setVista(usuario?.rol === "tecnico" || usuario?.rol === "cliente" ? "solicitudes" : "dashboard")
    return resultado
  }

  const cerrarSesion = () => {
    auth.cerrarSesion()
    setVista("dashboard")
  }

  const crearSolicitud = (datos) => {
    const clienteId =
      usuarioActivo.rol === "cliente" ? usuarioActivo.clienteId : Number(datos.clienteId)
    const especialidadId = Number(datos.especialidadId)

    if (!clienteId) return { ok: false, mensaje: "Selecciona un cliente." }
    const cliente = clientes.find((item) => item.id === clienteId)
    if (!cliente) return { ok: false, mensaje: "El cliente seleccionado no existe." }
    if (!cliente.activo) {
      return { ok: false, mensaje: "El cliente está inactivo y no admite nuevas solicitudes." }
    }
    if (!especialidadId) return { ok: false, mensaje: "Selecciona una categoría de servicio." }
    if (!datos.descripcion || datos.descripcion.trim().length < 15) {
      return { ok: false, mensaje: "La descripción debe tener al menos 15 caracteres." }
    }
    if (!datos.sede || !datos.sede.trim()) {
      return { ok: false, mensaje: "Indica la sede donde se atenderá el servicio." }
    }
    if (!datos.equipo || !datos.equipo.trim()) {
      return { ok: false, mensaje: "Indica el equipo o recurso afectado." }
    }

    const id = solicitudes.length ? Math.max(...solicitudes.map((item) => item.id)) + 1 : 1
    const fechaRegistro = hoyISO()
    const nueva = {
      id,
      codigo: "SOL-2026-" + String(id).padStart(4, "0"),
      clienteId,
      categoria: nombreEspecialidad(especialidadId),
      especialidadId,
      prioridad: datos.prioridad || "media",
      descripcion: datos.descripcion.trim(),
      sede: datos.sede.trim(),
      equipo: datos.equipo.trim(),
      estado: "registrada",
      tecnicoId: null,
      fechaRegistro,
      fechaLimite: calcularFechaLimite(fechaRegistro, datos.prioridad || "media"),
      fechaCierre: null,
      resolucion: "",
      adjunto: "",
    }

    setSolicitudes((prev) => [...prev, nueva])
    agregarHistorial(nueva.id, "", "registrada", "Registro de la solicitud")
    notificar(destinatariosCoordinacion(), nueva.id, "Nueva solicitud " + nueva.codigo + " registrada.")

    const usuarioCliente = usuarios.find((item) => item.clienteId === nueva.clienteId)
    if (usuarioCliente) {
      notificar([usuarioCliente], nueva.id, "Tu solicitud " + nueva.codigo + " fue registrada.")
    }

    return { ok: true }
  }

  const asignarTecnico = (solicitudId, tecnicoId, comentario) => {
    const solicitud = solicitudes.find((item) => item.id === solicitudId)
    const tecnico = tecnicos.find((item) => item.id === Number(tecnicoId))

    if (!solicitud || !tecnico) {
      return { ok: false, mensaje: "La solicitud o el técnico no existe." }
    }
    if (solicitud.estado === "cerrada" || solicitud.estado === "cancelada") {
      return { ok: false, mensaje: "Esta solicitud ya no admite asignaciones." }
    }
    if (solicitud.estado === "resuelta") {
      return { ok: false, mensaje: "La solicitud ya fue resuelta; solo falta cerrarla." }
    }
    if (tecnico.especialidadId !== solicitud.especialidadId) {
      return { ok: false, mensaje: "El técnico no tiene la especialidad requerida." }
    }
    if (!tecnico.activo || tecnico.disponibilidad !== "disponible") {
      return { ok: false, mensaje: "El técnico no está disponible para recibir solicitudes." }
    }

    const carga = solicitudes.filter(
      (item) =>
        item.tecnicoId === tecnico.id && ESTADOS_ACTIVOS.includes(item.estado)
    ).length

    if (carga >= tecnico.cargaMaxima) {
      return { ok: false, mensaje: "El técnico alcanzó su carga máxima de trabajo." }
    }

    const estadoAnterior = solicitud.estado
    const estadoNuevo =
      solicitud.estado === "registrada" || solicitud.estado === "aprobada"
        ? "asignada"
        : solicitud.estado

    setSolicitudes((prev) =>
      prev.map((item) =>
        item.id === solicitudId ? { ...item, tecnicoId: tecnico.id, estado: estadoNuevo } : item
      )
    )

    agregarHistorial(
      solicitudId,
      estadoAnterior,
      estadoNuevo,
      comentario && comentario.trim()
        ? comentario.trim()
        : "Asignación al técnico " + tecnico.nombre
    )

    notificar(
      destinatariosCoordinacion(),
      solicitudId,
      "La solicitud " + solicitud.codigo + " fue asignada a " + tecnico.nombre + "."
    )

    const usuarioTecnico = usuarios.find((item) => item.tecnicoId === tecnico.id)
    if (usuarioTecnico) {
      notificar(
        [usuarioTecnico],
        solicitudId,
        "Se te asignó la solicitud " + solicitud.codigo + "."
      )
    }

    const usuarioCliente = usuarios.find((item) => item.clienteId === solicitud.clienteId)
    if (usuarioCliente) {
      notificar(
        [usuarioCliente],
        solicitudId,
        "Tu solicitud " + solicitud.codigo + " fue asignada a " + tecnico.nombre + "."
      )
    }

    return { ok: true }
  }

  const cambiarEstado = (solicitudId, nuevoEstado, comentario, resolucion) => {
    const solicitud = solicitudes.find((item) => item.id === solicitudId)
    if (!solicitud) return { ok: false, mensaje: "La solicitud no existe." }

    if (usuarioActivo.rol === "cliente") {
      return { ok: false, mensaje: "El cliente no puede cambiar el estado de una solicitud." }
    }
    if (usuarioActivo.rol === "tecnico" && solicitud.tecnicoId !== usuarioActivo.tecnicoId) {
      return { ok: false, mensaje: "Solo puedes modificar las solicitudes asignadas a tu cargo." }
    }
    if (solicitud.estado === "cerrada") {
      return { ok: false, mensaje: "Una solicitud cerrada no puede retroceder de estado." }
    }
    if (solicitud.estado === "cancelada") {
      return { ok: false, mensaje: "Una solicitud cancelada no puede cambiar de estado." }
    }
    if (solicitud.estado === nuevoEstado) {
      return { ok: false, mensaje: "La solicitud ya se encuentra en ese estado." }
    }
    if (nuevoEstado === "asignada" && !solicitud.tecnicoId) {
      return {
        ok: false,
        mensaje: "Asigna un técnico antes de pasar la solicitud al estado Asignada.",
      }
    }

    const permitidos = TRANSICIONES[solicitud.estado] || []
    if (!permitidos.includes(nuevoEstado)) {
      return { ok: false, mensaje: "Ese cambio de estado no está permitido." }
    }

    const esFinal = nuevoEstado === "resuelta" || nuevoEstado === "cerrada"
    const textoResolucion = (resolucion || "").trim() || solicitud.resolucion

    if (esFinal && textoResolucion.trim().length < 20) {
      return {
        ok: false,
        mensaje: "Para resolver o cerrar, documenta la resolución (mínimo 20 caracteres).",
      }
    }

    const fechaCierre = esFinal ? solicitud.fechaCierre || hoyISO() : null

    setSolicitudes((prev) =>
      prev.map((item) =>
        item.id === solicitudId
          ? {
              ...item,
              estado: nuevoEstado,
              resolucion: esFinal ? textoResolucion : item.resolucion,
              fechaCierre,
            }
          : item
      )
    )

    agregarHistorial(
      solicitudId,
      solicitud.estado,
      nuevoEstado,
      comentario && comentario.trim() ? comentario.trim() : "Cambio de estado"
    )

    notificar(
      destinatariosCoordinacion(),
      solicitudId,
      "La solicitud " + solicitud.codigo + " pasó al estado " + etiquetaEstado(nuevoEstado) + "."
    )

    const usuarioCliente = usuarios.find((item) => item.clienteId === solicitud.clienteId)
    if (usuarioCliente) {
      notificar(
        [usuarioCliente],
        solicitudId,
        "Tu solicitud " + solicitud.codigo + " cambió al estado " + etiquetaEstado(nuevoEstado) + "."
      )
    }

    return { ok: true }
  }

  const crearCliente = (datos) => {
    const nombre = datos.nombre.trim()
    const ruc = datos.ruc.trim()
    const correo = datos.correo.trim()
    const telefono = datos.telefono.trim()
    const sede = datos.sede.trim()

    if (nombre.length < 3) return { ok: false, mensaje: "El nombre debe tener al menos 3 caracteres." }
    if (!/^\d{13}$/.test(ruc)) return { ok: false, mensaje: "El RUC debe tener exactamente 13 dígitos." }
    if (!correo.includes("@") || !correo.includes(".")) {
      return { ok: false, mensaje: "El correo no tiene un formato válido." }
    }
    if (!/^\d{7,10}$/.test(telefono)) {
      return { ok: false, mensaje: "El teléfono debe tener entre 7 y 10 dígitos." }
    }
    if (!sede) return { ok: false, mensaje: "La sede es obligatoria." }
    if (clientes.some((item) => item.ruc === ruc)) {
      return { ok: false, mensaje: "Ya existe un cliente con ese RUC." }
    }

    const id = clientes.length ? Math.max(...clientes.map((item) => item.id)) + 1 : 1
    const nuevo = {
      id,
      nombre,
      ruc,
      correo,
      telefono,
      sede,
      activo: Boolean(datos.activo),
    }
    setClientes((prev) => [...prev, nuevo])
    return { ok: true }
  }

  const editarCliente = (datos) => {
    const id = Number(datos.id)
    const nombre = datos.nombre.trim()
    const ruc = datos.ruc.trim()
    const correo = datos.correo.trim()
    const telefono = datos.telefono.trim()
    const sede = datos.sede.trim()

    if (nombre.length < 3) return { ok: false, mensaje: "El nombre debe tener al menos 3 caracteres." }
    if (!/^\d{13}$/.test(ruc)) return { ok: false, mensaje: "El RUC debe tener exactamente 13 dígitos." }
    if (!correo.includes("@") || !correo.includes(".")) {
      return { ok: false, mensaje: "El correo no tiene un formato válido." }
    }
    if (!/^\d{7,10}$/.test(telefono)) {
      return { ok: false, mensaje: "El teléfono debe tener entre 7 y 10 dígitos." }
    }
    if (!sede) return { ok: false, mensaje: "La sede es obligatoria." }
    if (clientes.some((item) => item.ruc === ruc && item.id !== id)) {
      return { ok: false, mensaje: "Ya existe otro cliente con ese RUC." }
    }

    setClientes((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, nombre, ruc, correo, telefono, sede, activo: Boolean(datos.activo) }
          : item
      )
    )
    return { ok: true }
  }

  const eliminarCliente = (id) => {
    if (solicitudes.some((item) => item.clienteId === id)) {
      return { ok: false, mensaje: "No se puede eliminar: el cliente tiene solicitudes registradas." }
    }
    if (usuarios.some((item) => item.clienteId === id)) {
      return { ok: false, mensaje: "No se puede eliminar: el cliente tiene un usuario asociado." }
    }
    setClientes((prev) => prev.filter((item) => item.id !== id))
    return { ok: true }
  }

  const crearTecnico = (datos) => {
    const nombre = datos.nombre.trim()
    const correo = datos.correo.trim()
    const telefono = datos.telefono.trim()
    const especialidadId = Number(datos.especialidadId)
    const cargaMaxima = Number(datos.cargaMaxima)

    if (nombre.length < 3) return { ok: false, mensaje: "El nombre debe tener al menos 3 caracteres." }
    if (!correo.includes("@") || !correo.includes(".")) {
      return { ok: false, mensaje: "El correo no tiene un formato válido." }
    }
    if (!/^\d{7,10}$/.test(telefono)) {
      return { ok: false, mensaje: "El teléfono debe tener entre 7 y 10 dígitos." }
    }
    if (!especialidades.some((item) => item.id === especialidadId)) {
      return { ok: false, mensaje: "Selecciona una especialidad válida." }
    }
    if (cargaMaxima < 1 || cargaMaxima > 10) {
      return { ok: false, mensaje: "La carga máxima debe estar entre 1 y 10." }
    }
    if (tecnicos.some((item) => item.correo === correo)) {
      return { ok: false, mensaje: "Ya existe un técnico con ese correo." }
    }

    const id = tecnicos.length ? Math.max(...tecnicos.map((item) => item.id)) + 1 : 1
    const nuevo = {
      id,
      nombre,
      correo,
      telefono,
      especialidadId,
      disponibilidad: datos.disponibilidad || "disponible",
      cargaMaxima,
      activo: Boolean(datos.activo),
    }
    setTecnicos((prev) => [...prev, nuevo])
    return { ok: true }
  }

  const editarTecnico = (datos) => {
    const id = Number(datos.id)
    const nombre = datos.nombre.trim()
    const correo = datos.correo.trim()
    const telefono = datos.telefono.trim()
    const especialidadId = Number(datos.especialidadId)
    const cargaMaxima = Number(datos.cargaMaxima)

    if (nombre.length < 3) return { ok: false, mensaje: "El nombre debe tener al menos 3 caracteres." }
    if (!correo.includes("@") || !correo.includes(".")) {
      return { ok: false, mensaje: "El correo no tiene un formato válido." }
    }
    if (!/^\d{7,10}$/.test(telefono)) {
      return { ok: false, mensaje: "El teléfono debe tener entre 7 y 10 dígitos." }
    }
    if (!especialidades.some((item) => item.id === especialidadId)) {
      return { ok: false, mensaje: "Selecciona una especialidad válida." }
    }
    if (cargaMaxima < 1 || cargaMaxima > 10) {
      return { ok: false, mensaje: "La carga máxima debe estar entre 1 y 10." }
    }
    if (tecnicos.some((item) => item.correo === correo && item.id !== id)) {
      return { ok: false, mensaje: "Ya existe otro técnico con ese correo." }
    }

    setTecnicos((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              nombre,
              correo,
              telefono,
              especialidadId,
              disponibilidad: datos.disponibilidad || item.disponibilidad,
              cargaMaxima,
              activo: Boolean(datos.activo),
            }
          : item
      )
    )
    return { ok: true }
  }

  const eliminarTecnico = (id) => {
    const tieneActivas = solicitudes.some(
      (item) =>
        item.tecnicoId === id && item.estado !== "cerrada" && item.estado !== "cancelada"
    )
    if (tieneActivas) {
      return { ok: false, mensaje: "No se puede eliminar: el técnico tiene solicitudes activas." }
    }
    if (usuarios.some((item) => item.tecnicoId === id)) {
      return { ok: false, mensaje: "No se puede eliminar: el técnico tiene un usuario asociado." }
    }
    setTecnicos((prev) => prev.filter((item) => item.id !== id))
    return { ok: true }
  }

  const crearEspecialidad = (datos) => {
    const nombre = datos.nombre.trim()
    const descripcion = datos.descripcion.trim()

    if (nombre.length < 3) return { ok: false, mensaje: "El nombre debe tener al menos 3 caracteres." }
    if (especialidades.some((item) => item.nombre.toLowerCase() === nombre.toLowerCase())) {
      return { ok: false, mensaje: "Ya existe una especialidad con ese nombre." }
    }

    const id = especialidades.length
      ? Math.max(...especialidades.map((item) => item.id)) + 1
      : 1
    setEspecialidades((prev) => [...prev, { id, nombre, descripcion }])
    return { ok: true }
  }

  const editarEspecialidad = (datos) => {
    const id = Number(datos.id)
    const nombre = datos.nombre.trim()
    const descripcion = datos.descripcion.trim()

    if (nombre.length < 3) return { ok: false, mensaje: "El nombre debe tener al menos 3 caracteres." }
    if (
      especialidades.some(
        (item) => item.nombre.toLowerCase() === nombre.toLowerCase() && item.id !== id
      )
    ) {
      return { ok: false, mensaje: "Ya existe otra especialidad con ese nombre." }
    }

    setEspecialidades((prev) =>
      prev.map((item) => (item.id === id ? { ...item, nombre, descripcion } : item))
    )
    return { ok: true }
  }

  const eliminarEspecialidad = (id) => {
    if (tecnicos.some((item) => item.especialidadId === id)) {
      return { ok: false, mensaje: "No se puede eliminar: hay técnicos que usan esta especialidad." }
    }
    setEspecialidades((prev) => prev.filter((item) => item.id !== id))
    return { ok: true }
  }

  const marcarLeida = (id) => {
    setNotificaciones((prev) =>
      prev.map((item) =>
        item.id === id && item.usuarioId === usuarioActivo.id
          ? { ...item, leida: true }
          : item
      )
    )
  }

  const marcarTodas = () => {
    setNotificaciones((prev) =>
      prev.map((item) =>
        item.usuarioId === usuarioActivo.id ? { ...item, leida: true } : item
      )
    )
  }

  const solicitudesVisibles = () => {
    if (usuarioActivo.rol === "cliente") {
      return solicitudes.filter((item) => item.clienteId === usuarioActivo.clienteId)
    }
    if (usuarioActivo.rol === "tecnico") {
      return solicitudes.filter((item) => item.tecnicoId === usuarioActivo.tecnicoId)
    }
    return solicitudes
  }

  const noLeidas = usuarioActivo
    ? notificaciones.filter((item) => item.usuarioId === usuarioActivo.id && !item.leida)
        .length
    : 0

  const renderVista = () => {
    if (!puedeVer(usuarioActivo.rol, vista)) {
      return (
        <EmptyState
          titulo="Sección no disponible"
          mensaje="Tu rol no tiene acceso a esta sección del sistema."
        />
      )
    }

    if (vista === "dashboard") {
      return (
        <Dashboard
          usuario={usuarioActivo}
          solicitudes={solicitudes}
          tecnicos={tecnicos}
          clientes={clientes}
          onNavegar={setVista}
        />
      )
    }

    if (vista === "solicitudes") {
      return (
        <ListaSolicitudes
          solicitudes={solicitudesVisibles()}
          clientes={clientes}
          tecnicos={tecnicos}
          especialidades={especialidades}
          historial={historial}
          usuarios={usuarios}
          usuario={usuarioActivo}
          onCrear={crearSolicitud}
          onAsignar={asignarTecnico}
          onCambiarEstado={cambiarEstado}
        />
      )
    }

    if (vista === "clientes") {
      return (
        <ListaClientes
          clientes={clientes}
          solicitudes={solicitudes}
          onCrear={crearCliente}
          onEditar={editarCliente}
          onEliminar={eliminarCliente}
        />
      )
    }

    if (vista === "tecnicos") {
      return (
        <ListaTecnicos
          tecnicos={tecnicos}
          especialidades={especialidades}
          solicitudes={solicitudes}
          onCrear={crearTecnico}
          onEditar={editarTecnico}
          onEliminar={eliminarTecnico}
        />
      )
    }

    if (vista === "catalogos") {
      return (
        <ListaEspecialidades
          especialidades={especialidades}
          tecnicos={tecnicos}
          onCrear={crearEspecialidad}
          onEditar={editarEspecialidad}
          onEliminar={eliminarEspecialidad}
        />
      )
    }

    if (vista === "notificaciones") {
      return (
        <PanelNotificaciones
          notificaciones={notificaciones}
          usuario={usuarioActivo}
          solicitudes={solicitudes}
          onMarcarLeida={marcarLeida}
          onMarcarTodas={marcarTodas}
        />
      )
    }

    if (vista === "perfil") {
      return (
        <MiPerfil
          usuario={usuarioActivo}
          cliente={clientes.find((item) => item.id === usuarioActivo.clienteId)}
          tecnico={tecnicos.find((item) => item.id === usuarioActivo.tecnicoId)}
          especialidades={especialidades}
          onCerrarSesion={cerrarSesion}
        />
      )
    }

    return <EmptyState titulo="Vista no encontrada" mensaje="Selecciona una opción del menú." />
  }

  return (
    <RutaProtegida
      autenticado={auth.autenticado}
      cargando={auth.cargando}
      usuariosDemo={usuarios}
      iniciarSesion={iniciarSesion}
    >
      <div className="app">
        <Sidebar
          usuario={usuarioActivo}
          vista={vista}
          noLeidas={noLeidas}
          onNavegar={setVista}
          onCerrarSesion={cerrarSesion}
        />
        <div className="app-main">
          <Header
            usuario={usuarioActivo}
            vista={vista}
            noLeidas={noLeidas}
            onNavegar={setVista}
          />
          <main className="app-contenido">{renderVista()}</main>
        </div>
      </div>
    </RutaProtegida>
  )
}

export default App
