import Boton from "../ui/Boton.jsx"
import { formatearFecha } from "../../utils/formato.js"

function ItemNotificacion({ notificacion, solicitud, onMarcar }) {
  return (
    <li className={notificacion.leida ? "noti-item" : "noti-item noti-no-leida"}>
      <span className="noti-punto" aria-hidden="true" />
      <div className="noti-contenido">
        <p className="noti-mensaje">{notificacion.mensaje}</p>
        <p className="noti-meta">
          {solicitud ? solicitud.codigo + " · " : ""}
          {formatearFecha(notificacion.fecha)}
        </p>
      </div>
      {!notificacion.leida && onMarcar && (
        <Boton
          texto="Marcar leída"
          tipo="fantasma"
          pequeno
          onClick={() => onMarcar(notificacion.id)}
        />
      )}
    </li>
  )
}

export default ItemNotificacion
