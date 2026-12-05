import { formatearFecha, hoyISO } from "../../utils/formato.js"
import { etiquetaVista } from "../../utils/permisos.js"
import "./layout.css"

function Header({ usuario, vista, noLeidas, onNavegar }) {
  return (
    <header className="lay-header">
      <div>
        <h1 className="lay-header-titulo">{etiquetaVista(vista)}</h1>
        <p className="lay-header-sub">
          ServiGest Ecuador · {formatearFecha(hoyISO(), false)}
        </p>
      </div>

      <div className="lay-header-derecha">
        <span className="lay-header-usuario">{usuario.nombre}</span>
        <button
          type="button"
          className="lay-noti"
          onClick={() => onNavegar("notificaciones")}
          aria-label="Ver notificaciones"
        >
          Notificaciones
          {noLeidas > 0 && <span className="lay-contador">{noLeidas}</span>}
        </button>
      </div>
    </header>
  )
}

export default Header
