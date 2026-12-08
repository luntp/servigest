import EmptyState from "../ui/EmptyState.jsx"
import ItemNotificacion from "./ItemNotificacion.jsx"
import "./notificaciones.css"

function PanelNotificaciones({
  notificaciones,
  usuario,
  solicitudes,
  errorApi,
  cargandoApi,
  estadoConexion,
  errorSse,
}) {
  const propias = notificaciones
    .filter((notificacion) => notificacion.usuarioId === usuario.id)
    .slice()
    .reverse()

  const noLeidas = propias.filter((notificacion) => !notificacion.leida).length

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Notificaciones</h2>
          <p className="ui-seccion-sub">
            {propias.length} notificaciones · {noLeidas} sin leer
          </p>
          <p className="ui-seccion-sub">Conexión SSE: {estadoConexion}</p>
        </div>
      </div>

      {errorApi && (
        <p className="ui-alerta ui-alerta-error">
          No fue posible cargar las notificaciones: {errorApi.message}
        </p>
      )}
      {cargandoApi && (
        <p className="ui-ayuda">Cargando notificaciones del servidor...</p>
      )}
      {errorSse && <p className="ui-ayuda">{errorSse.message}</p>}
      {propias.length === 0 ? (
        <EmptyState
          titulo="No tienes notificaciones"
          mensaje="Aquí aparecerán los avisos de tus solicitudes y asignaciones."
        />
      ) : (
        <ul className="noti-lista">
          {propias.map((notificacion) => (
            <ItemNotificacion
              key={notificacion.id}
              notificacion={notificacion}
              solicitud={solicitudes.find(
                (solicitud) => solicitud.id === notificacion.solicitudId
              )}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default PanelNotificaciones
