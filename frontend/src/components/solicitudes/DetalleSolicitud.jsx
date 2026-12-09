import { useState } from "react"
import Badge from "../ui/Badge.jsx"
import Boton from "../ui/Boton.jsx"
import CampoSelect from "../ui/CampoSelect.jsx"
import CampoTexto from "../ui/CampoTexto.jsx"
import {
  ESTADOS_SOLICITUD,
  etiquetaDisponibilidad,
  etiquetaEstado,
  etiquetaPrioridad,
  formatearFecha,
  tonoEstado,
  tonoPrioridad,
} from "../../utils/formato.js"
import { ESTADOS_ACTIVOS, TRANSICIONES, estaVencida } from "../../utils/plazos.js"
import "./solicitudes.css"

function DetalleSolicitud({
  solicitud,
  cliente,
  tecnico,
  historial,
  usuarios,
  tecnicos,
  solicitudes,
  usuario,
  onAsignar,
  onCambiarEstado,
  onVolver,
}) {
  const [tecnicoId, setTecnicoId] = useState(
    solicitud.tecnicoId ? String(solicitud.tecnicoId) : ""
  )
  const [comentarioAsignacion, setComentarioAsignacion] = useState("")
  const [nuevoEstado, setNuevoEstado] = useState("")
  const [comentarioEstado, setComentarioEstado] = useState("")
  const [resolucion, setResolucion] = useState(solicitud.resolucion || "")
  const [mensaje, setMensaje] = useState("")
  const [error, setError] = useState("")

  const vencida = estaVencida(solicitud)
  const transiciones = TRANSICIONES[solicitud.estado] || []
  const puedeAsignar = usuario.rol === "administrador" || usuario.rol === "coordinador"
  const puedeGestionar =
    puedeAsignar ||
    (usuario.rol === "tecnico" && solicitud.tecnicoId === usuario.tecnicoId)

  const tecnicosCompatibles = tecnicos.filter(
    (item) =>
      item.especialidadId === solicitud.especialidadId &&
      item.activo &&
      item.disponibilidad === "disponible"
  )

  const cargaDe = (id) =>
    solicitudes.filter(
      (item) => item.tecnicoId === id && ESTADOS_ACTIVOS.includes(item.estado)
    ).length

  const historialSolicitud = historial
    .filter((item) => item.solicitudId === solicitud.id)
    .slice()
    .reverse()

  const opcionesEstado = ESTADOS_SOLICITUD.filter((estado) =>
    transiciones.includes(estado.valor)
  )

  const esFinal = nuevoEstado === "resuelta" || nuevoEstado === "cerrada"
  const permiteAsignacion = [
    "registrada",
    "aprobada",
    "asignada",
    "en_proceso",
    "pendiente_informacion",
  ].includes(solicitud.estado)

  const manejarAsignar = async (evento) => {
    evento.preventDefault()
    setMensaje("")
    setError("")

    if (!tecnicoId) {
      setError("Selecciona un técnico para asignar.")
      return
    }

    const resultado = await onAsignar(solicitud.id, Number(tecnicoId), comentarioAsignacion)
    if (!resultado.ok) {
      setError(resultado.mensaje)
      return
    }

    setMensaje("Técnico asignado correctamente.")
    setComentarioAsignacion("")
  }

  const manejarEstado = async (evento) => {
    evento.preventDefault()
    setMensaje("")
    setError("")

    if (!nuevoEstado) {
      setError("Selecciona el nuevo estado de la solicitud.")
      return
    }

    const resultado = await onCambiarEstado(
      solicitud.id,
      nuevoEstado,
      comentarioEstado,
      resolucion
    )
    if (!resultado.ok) {
      setError(resultado.mensaje)
      return
    }

    setMensaje("Estado actualizado a " + etiquetaEstado(nuevoEstado) + ".")
    setNuevoEstado("")
    setComentarioEstado("")
  }

  return (
    <section>
      <div className="sol-volver">
        <Boton texto="← Volver al listado" tipo="fantasma" onClick={onVolver} />
      </div>

      <div className="sol-detalle-cabecera">
        <div>
          <h2 className="sol-detalle-codigo">{solicitud.codigo}</h2>
          <p className="ui-seccion-sub">{solicitud.descripcion}</p>
        </div>
        <div className="sol-badges">
          <Badge
            texto={etiquetaEstado(solicitud.estado)}
            tono={tonoEstado(solicitud.estado)}
          />
          <Badge
            texto={etiquetaPrioridad(solicitud.prioridad)}
            tono={tonoPrioridad(solicitud.prioridad)}
          />
          {vencida && <Badge texto="Vencida" tono="error" />}
        </div>
      </div>

      {(mensaje || error) && (
        <p className={error ? "ui-alerta ui-alerta-error" : "ui-alerta ui-alerta-exito"}>
          {error || mensaje}
        </p>
      )}

      <div className="ui-panel sol-bloque">
        <h3 className="ui-panel-titulo">Datos de la solicitud</h3>
        <div className="ui-detalle-grid">
          <div>
            <span className="ui-dato-label">Cliente</span>
            <span className="ui-dato-valor">{cliente ? cliente.nombre : "Sin cliente"}</span>
          </div>
          <div>
            <span className="ui-dato-label">Técnico asignado</span>
            <span className="ui-dato-valor">{tecnico ? tecnico.nombre : "Sin asignar"}</span>
          </div>
          <div>
            <span className="ui-dato-label">Categoría</span>
            <span className="ui-dato-valor">{solicitud.categoria}</span>
          </div>
          <div>
            <span className="ui-dato-label">Sede</span>
            <span className="ui-dato-valor">{solicitud.sede}</span>
          </div>
          <div>
            <span className="ui-dato-label">Equipo o recurso</span>
            <span className="ui-dato-valor">{solicitud.equipo}</span>
          </div>
          <div>
            <span className="ui-dato-label">Fecha de registro</span>
            <span className="ui-dato-valor">{formatearFecha(solicitud.fechaRegistro)}</span>
          </div>
          <div>
            <span className="ui-dato-label">Fecha límite</span>
            <span className="ui-dato-valor">{formatearFecha(solicitud.fechaLimite)}</span>
          </div>
          <div>
            <span className="ui-dato-label">Fecha de cierre</span>
            <span className="ui-dato-valor">
              {solicitud.fechaCierre ? formatearFecha(solicitud.fechaCierre) : "Pendiente"}
            </span>
          </div>
          {solicitud.adjunto && (
            <div>
              <span className="ui-dato-label">Adjunto</span>
              <span className="ui-dato-valor">{solicitud.adjunto}</span>
            </div>
          )}
        </div>

        {solicitud.resolucion && (
          <>
            <hr className="ui-divisor" />
            <span className="ui-dato-label">Resolución documentada</span>
            <p className="sol-resolucion">{solicitud.resolucion}</p>
          </>
        )}
      </div>

      {puedeGestionar && (
        <div className="sol-columnas">
          {puedeAsignar && permiteAsignacion && (
            <div className="ui-panel">
              <h3 className="ui-panel-titulo">
                {solicitud.tecnicoId ? "Reasignar técnico" : "Asignar técnico"}
              </h3>

              {tecnicosCompatibles.length === 0 ? (
                <p className="ui-ayuda">
                  No hay técnicos activos con la especialidad {solicitud.categoria}.
                </p>
              ) : (
                <form className="ui-form" onSubmit={manejarAsignar}>
                  <CampoSelect
                    id="sol-tecnico"
                    label="Técnico"
                    name="tecnicoId"
                    value={tecnicoId}
                    onChange={(evento) => {
                      setTecnicoId(evento.target.value)
                      setError("")
                      setMensaje("")
                    }}
                    placeholder="Selecciona un técnico"
                    opciones={tecnicosCompatibles.map((item) => ({
                      valor: item.id,
                      etiqueta:
                        item.nombre +
                        " · " +
                        etiquetaDisponibilidad(item.disponibilidad) +
                        " · " +
                        cargaDe(item.id) +
                        "/" +
                        item.cargaMaxima,
                    }))}
                  />
                  <CampoTexto
                    id="sol-comentario-asignacion"
                    label="Comentario de asignación"
                    name="comentarioAsignacion"
                    value={comentarioAsignacion}
                    onChange={(evento) => setComentarioAsignacion(evento.target.value)}
                    placeholder="Ej.: asignado por especialidad y disponibilidad"
                  />
                  <p className="ui-ayuda">
                    La carga máxima y la especialidad se validan antes de asignar.
                  </p>
                  <div className="ui-acciones">
                    <Boton
                      texto={solicitud.tecnicoId ? "Reasignar" : "Asignar"}
                      type="submit"
                    />
                  </div>
                </form>
              )}
            </div>
          )}

          <div className="ui-panel">
            <h3 className="ui-panel-titulo">Cambiar estado</h3>

            {opcionesEstado.length === 0 ? (
              <p className="ui-ayuda">
                No hay transiciones disponibles: la solicitud está {solicitud.estado}.
              </p>
            ) : (
              <form className="ui-form" onSubmit={manejarEstado}>
                <CampoSelect
                  id="sol-nuevo-estado"
                  label="Nuevo estado"
                  name="nuevoEstado"
                  value={nuevoEstado}
                  onChange={(evento) => {
                    setNuevoEstado(evento.target.value)
                    setError("")
                    setMensaje("")
                  }}
                  placeholder="Selecciona el nuevo estado"
                  opciones={opcionesEstado.map((estado) => ({
                    valor: estado.valor,
                    etiqueta: estado.etiqueta,
                  }))}
                />

                {esFinal && (
                  <CampoTexto
                    id="sol-resolucion"
                    label="Resolución documentada"
                    name="resolucion"
                    value={resolucion}
                    onChange={(evento) => setResolucion(evento.target.value)}
                    placeholder="Describe el trabajo realizado y el resultado"
                    multiline
                  />
                )}

                <CampoTexto
                  id="sol-comentario-estado"
                  label="Comentario del cambio"
                  name="comentarioEstado"
                  value={comentarioEstado}
                  onChange={(evento) => setComentarioEstado(evento.target.value)}
                  placeholder="Opcional: detalle de la transición"
                />

                <p className="ui-ayuda">
                  Regla: no se puede cerrar sin resolución (mínimo 20 caracteres) y una
                  solicitud cerrada no retrocede de estado.
                </p>

                <div className="ui-acciones">
                  <Boton texto="Actualizar estado" type="submit" />
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {!puedeGestionar && (
        <p className="ui-alerta ui-alerta-info sol-bloque">
          Puedes consultar el avance de tu solicitud. Los cambios de estado los realiza el
          equipo de ServiGest.
        </p>
      )}

      <div className="ui-panel sol-bloque">
        <h3 className="ui-panel-titulo">Historial de cambios</h3>

        {historialSolicitud.length === 0 ? (
          <p className="ui-ayuda">Esta solicitud todavía no tiene movimientos registrados.</p>
        ) : (
          <ul className="sol-historial">
            {historialSolicitud.map((item) => {
              const autor = usuarios.find((usuarioItem) => usuarioItem.id === item.usuarioId)
              return (
                <li key={item.id} className="sol-historial-item">
                  <span className="sol-historial-fecha">{formatearFecha(item.fecha)}</span>
                  <div>
                    <strong>{autor ? autor.nombre : "Sistema"}</strong>
                    <p>
                      {item.estadoAnterior
                        ? etiquetaEstado(item.estadoAnterior) + " → "
                        : ""}
                      {etiquetaEstado(item.estadoNuevo)}
                    </p>
                    {item.comentario && (
                      <p className="sol-historial-comentario">{item.comentario}</p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

export default DetalleSolicitud
