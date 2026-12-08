import Boton from "../ui/Boton.jsx"
import EmptyState from "../ui/EmptyState.jsx"
import ItemNotificacion from "./ItemNotificacion.jsx"
import "./notificaciones.css"
import { combinarNotificaciones, useNotificaciones } from "../../hooks/useNotificaciones.js"

function PanelNotificaciones({
  notificaciones,
  usuario,
  solicitudes,
  onMarcarLeida,
  onMarcarTodas,
}) {
  const sse = useNotificaciones()
  const todas = combinarNotificaciones(notificaciones, sse.notificaciones)
  const propias = todas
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
          <p className="ui-seccion-sub">
            Conexión SSE: {sse.estadoConexion}
            {sse.error ? ` · ${sse.error.message}` : ""}
          </p>
        </div>
        {noLeidas > 0 && (
          <Boton
            texto="Marcar todas como leídas"
            tipo="secundario"
            onClick={onMarcarTodas}
          />
        )}
      </div>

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
              onMarcar={onMarcarLeida}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default PanelNotificaciones
