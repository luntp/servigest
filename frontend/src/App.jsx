import { useCallback, useEffect, useState } from "react"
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
import { puedeVer } from "./utils/permisos.js"
import { useAuth } from "./auth/AuthContextValue.js"
import RutaProtegida from "./auth/RutaProtegida.jsx"
import { VISTA_DASHBOARD } from "./routes/routes_dashboard.js"
import { VISTA_NOTIFICACIONES } from "./routes/routes_notificaciones.js"
import { useNotificaciones } from "./hooks/useNotificaciones.js"
import { clienteFetch } from "./api/cliente.js"

const adaptarSolicitud = (solicitud) => ({
  id: solicitud.id,
  codigo: solicitud.codigo,
  clienteId: solicitud.clienteId,
  categoria: solicitud.categoria ? solicitud.categoria.nombre : "",
  especialidadId: solicitud.especialidadId,
  prioridad: solicitud.prioridad,
  descripcion: solicitud.descripcion,
  sede: solicitud.sede,
  equipo: solicitud.equipo,
  estado: solicitud.estado,
  tecnicoId: solicitud.tecnicoId,
  fechaRegistro: solicitud.fechaRegistro,
  fechaLimite: solicitud.fechaLimite,
  fechaCierre: solicitud.fechaCierre,
  resolucion: solicitud.resolucion || "",
  adjunto: solicitud.adjunto || "",
})

const unicos = (lista) => {
  const mapa = new Map()
  lista.filter(Boolean).forEach((item) => {
    if (item.id !== undefined && !mapa.has(item.id)) mapa.set(item.id, item)
  })
  return [...mapa.values()]
}

const respuestaError = (error) => ({
  ok: false,
  mensaje: error.message || "No se pudo completar la operación",
})

function App() {
  const auth = useAuth()
  const notificacionesApi = useNotificaciones()
  const usuarioActivo = auth.usuario

  const [vista, setVista] = useState(VISTA_DASHBOARD)
  const [clientes, setClientes] = useState([])
  const [especialidades, setEspecialidades] = useState([])
  const [categorias, setCategorias] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [historial, setHistorial] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [cargandoDatos, setCargandoDatos] = useState(false)
  const [errorDatos, setErrorDatos] = useState("")

  const cargarDatos = useCallback(async () => {
    if (!usuarioActivo) return

    setCargandoDatos(true)
    setErrorDatos("")

    try {
      const [resSolicitudes, resEspecialidades, resCategorias] = await Promise.all([
        clienteFetch("/solicitudes?page=1&limit=50"),
        clienteFetch("/especialidades?page=1&limit=50"),
        clienteFetch("/categorias?page=1&limit=50"),
      ])

      const solicitudesApi = resSolicitudes?.data || []
      const especialidadesApi = resEspecialidades?.data || []
      const categoriasApi = resCategorias?.data || []

      let clientesApi = []
      let tecnicosApi = []

      if (usuarioActivo.rol === "administrador" || usuarioActivo.rol === "coordinador") {
        const [resClientes, resTecnicos] = await Promise.all([
          clienteFetch("/clientes?page=1&limit=50"),
          clienteFetch("/tecnicos?page=1&limit=50"),
        ])
        clientesApi = resClientes?.data || []
        tecnicosApi = resTecnicos?.data || []
      } else {
        clientesApi = unicos(solicitudesApi.map((solicitud) => solicitud.cliente))
        tecnicosApi = unicos(solicitudesApi.map((solicitud) => solicitud.tecnico))
      }

      const respuestasHistorial = await Promise.all(
        solicitudesApi.map((solicitud) =>
          clienteFetch(`/solicitudes/${solicitud.id}/historial`)
            .then((respuesta) => respuesta?.data || [])
            .catch(() => [])
        )
      )

      const historialPlano = respuestasHistorial.flat().map((item) => ({
        id: item.id,
        solicitudId: item.solicitudId,
        estadoAnterior: item.estadoAnterior,
        estadoNuevo: item.estadoNuevo,
        usuarioId: item.usuario ? item.usuario.id : null,
        fecha: item.fecha,
        comentario: item.comentario,
      }))

      const autores = unicos(
        respuestasHistorial.flat().map((item) => item.usuario)
      )

      setSolicitudes(solicitudesApi.map(adaptarSolicitud))
      setEspecialidades(especialidadesApi)
      setCategorias(categoriasApi.filter((categoria) => categoria.activo !== false))
      setClientes(clientesApi)
      setTecnicos(tecnicosApi)
      setHistorial(historialPlano)
      setUsuarios(unicos([usuarioActivo, ...autores]))
    } catch (error) {
      setErrorDatos(error.message || "No se pudieron cargar los datos")
    } finally {
      setCargandoDatos(false)
    }
  }, [usuarioActivo])

  useEffect(() => {
    if (!usuarioActivo) {
      setSolicitudes([])
      setHistorial([])
      setClientes([])
      setTecnicos([])
      setEspecialidades([])
      return
    }
    cargarDatos()
  }, [usuarioActivo, cargarDatos])

  useEffect(() => {
    if (!usuarioActivo) return
    setVista(
      usuarioActivo.rol === "tecnico" || usuarioActivo.rol === "cliente"
        ? "solicitudes"
        : VISTA_DASHBOARD
    )
  }, [usuarioActivo])

  const iniciarSesion = async (correo, clave) => {
    const resultado = await auth.iniciarSesion(correo, clave)
    if (resultado.ok) {
      setVista(
        resultado.usuario?.rol === "tecnico" || resultado.usuario?.rol === "cliente"
          ? "solicitudes"
          : VISTA_DASHBOARD
      )
    }
    return resultado
  }

  const cerrarSesion = () => {
    auth.cerrarSesion()
    setVista(VISTA_DASHBOARD)
  }

  const crearSolicitud = async (datos) => {
    try {
      const cuerpo = {
        categoriaId: Number(datos.especialidadId),
        prioridad: datos.prioridad,
        descripcion: datos.descripcion,
        sede: datos.sede,
        equipo: datos.equipo,
      }
      if (usuarioActivo.rol !== "cliente") {
        cuerpo.clienteId = Number(datos.clienteId)
      }
      await clienteFetch("/solicitudes", {
        method: "POST",
        body: JSON.stringify(cuerpo),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const asignarTecnico = async (solicitudId, tecnicoId, motivo) => {
    try {
      await clienteFetch(`/solicitudes/${solicitudId}/asignaciones`, {
        method: "POST",
        body: JSON.stringify({ tecnicoId, motivo }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const cambiarEstado = async (solicitudId, nuevoEstado, comentario, resolucion) => {
    try {
      await clienteFetch(`/solicitudes/${solicitudId}/estado`, {
        method: "PATCH",
        body: JSON.stringify({ estado: nuevoEstado, comentario, resolucion }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const crearCliente = async (datos) => {
    try {
      await clienteFetch("/clientes", {
        method: "POST",
        body: JSON.stringify({
          nombre: datos.nombre,
          ruc: datos.ruc,
          correo: datos.correo,
          telefono: datos.telefono,
          sede: datos.sede,
          activo: Boolean(datos.activo),
        }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const editarCliente = async (datos) => {
    try {
      await clienteFetch(`/clientes/${datos.id}`, {
        method: "PUT",
        body: JSON.stringify({
          nombre: datos.nombre,
          ruc: datos.ruc,
          correo: datos.correo,
          telefono: datos.telefono,
          sede: datos.sede,
          activo: Boolean(datos.activo),
        }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const eliminarCliente = async (id) => {
    try {
      await clienteFetch(`/clientes/${id}`, { method: "DELETE" })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const crearTecnico = async (datos) => {
    try {
      await clienteFetch("/tecnicos", {
        method: "POST",
        body: JSON.stringify({
          nombre: datos.nombre,
          correo: datos.correo,
          telefono: datos.telefono,
          especialidadId: Number(datos.especialidadId),
          disponibilidad: datos.disponibilidad,
          cargaMaxima: Number(datos.cargaMaxima),
          activo: Boolean(datos.activo),
        }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const editarTecnico = async (datos) => {
    try {
      await clienteFetch(`/tecnicos/${datos.id}`, {
        method: "PUT",
        body: JSON.stringify({
          nombre: datos.nombre,
          correo: datos.correo,
          telefono: datos.telefono,
          especialidadId: Number(datos.especialidadId),
          disponibilidad: datos.disponibilidad,
          cargaMaxima: Number(datos.cargaMaxima),
          activo: Boolean(datos.activo),
        }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const eliminarTecnico = async (id) => {
    try {
      await clienteFetch(`/tecnicos/${id}`, { method: "DELETE" })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const crearEspecialidad = async (datos) => {
    try {
      await clienteFetch("/especialidades", {
        method: "POST",
        body: JSON.stringify({ nombre: datos.nombre, descripcion: datos.descripcion }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const editarEspecialidad = async (datos) => {
    try {
      await clienteFetch(`/especialidades/${datos.id}`, {
        method: "PUT",
        body: JSON.stringify({ nombre: datos.nombre, descripcion: datos.descripcion }),
      })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const eliminarEspecialidad = async (id) => {
    try {
      await clienteFetch(`/especialidades/${id}`, { method: "DELETE" })
      await cargarDatos()
      return { ok: true }
    } catch (error) {
      return respuestaError(error)
    }
  }

  const noLeidas = usuarioActivo
    ? notificacionesApi.notificaciones.filter(
        (item) => item.usuarioId === usuarioActivo.id && !item.leida
      ).length
    : 0

  const renderVista = () => {
    if (!usuarioActivo) return null

    if (!puedeVer(usuarioActivo.rol, vista)) {
      return (
        <EmptyState
          titulo="Sección no disponible"
          mensaje="Tu rol no tiene acceso a esta sección del sistema."
        />
      )
    }

    if (vista === VISTA_DASHBOARD) {
      return <Dashboard usuario={usuarioActivo} />
    }

    if (vista === "solicitudes") {
      return (
        <ListaSolicitudes
          solicitudes={solicitudes}
          clientes={clientes.filter((cliente) => cliente.activo !== false)}
          tecnicos={tecnicos}
          especialidades={categorias}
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

    if (vista === VISTA_NOTIFICACIONES) {
      return (
        <PanelNotificaciones
          notificaciones={notificacionesApi.notificaciones}
          usuario={usuarioActivo}
          solicitudes={solicitudes}
          errorApi={notificacionesApi.errorApi}
          cargandoApi={notificacionesApi.cargando}
          estadoConexion={notificacionesApi.estadoConexion}
          onMarcarLeida={notificacionesApi.marcarLeida}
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
      errorSesion={auth.errorSesion}
      usuariosDemo={usuariosIniciales}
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
          <main className="app-contenido">
            {errorDatos && <p className="ui-alerta ui-alerta-error">{errorDatos}</p>}
            {cargandoDatos && <p className="ui-ayuda">Cargando datos del servidor...</p>}
            {renderVista()}
          </main>
        </div>
      </div>
    </RutaProtegida>
  )
}

export default App