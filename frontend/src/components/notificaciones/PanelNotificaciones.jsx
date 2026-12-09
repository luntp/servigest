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
  onMarcarLeida,
}) {
  const propias = notificaciones
    .filter((notificacion) => notificacion.usuarioId === usuario.id)
    .slice()
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))

  const noLeidas = propias.filter((notificacion) => !notificacion.leida).length

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Notificaciones</h2>
          <p className="ui-seccion-sub">
            {propias.length} notificaciones · {noLeidas} sin leer
          </p>
          <p className="ui-seccion-sub">Notificaciones en vivo: {estadoConexion}</p>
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

      {propias.length === 0 ? (
        <EmptyState
          titulo="No tienes notificaciones"
          mensaje="Cuando se registre o cambie una solicitud, aparecerá aquí."
        />
      ) : (
        <ul className="notif-lista">
          {propias.map((notificacion) => (
            <ItemNotificacion
              key={notificacion.id}
              notificacion={notificacion}
              solicitud={solicitudes.find(
                (solicitud) => solicitud.id === notificacion.solicitudId
              )}
              onMarcar={() => onMarcarLeida(notificacion.id)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default PanelNotificaciones