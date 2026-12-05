import { etiquetaRol } from "../../utils/formato.js"
import { MENU_POR_ROL, VISTAS } from "../../utils/permisos.js"
import "./layout.css"

function Sidebar({ usuario, vista, noLeidas, onNavegar, onCerrarSesion }) {
  const menu = MENU_POR_ROL[usuario.rol] || []

  return (
    <aside className="lay-sidebar">
      <div className="lay-marca">
        <span className="lay-logo">SG</span>
        <div>
          <strong>ServiGest</strong>
          <small>Gestión de servicios</small>
        </div>
      </div>

      <nav className="lay-menu" aria-label="Menú principal">
        {menu.map((valor) => {
          const item = VISTAS.find((vistaItem) => vistaItem.valor === valor)
          const activo = vista === valor
          return (
            <button
              key={valor}
              type="button"
              className={activo ? "lay-menu-boton lay-menu-activo" : "lay-menu-boton"}
              onClick={() => onNavegar(valor)}
            >
              <span>{item ? item.etiqueta : valor}</span>
              {valor === "notificaciones" && noLeidas > 0 && (
                <span className="lay-contador">{noLeidas}</span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="lay-usuario">
        <span className="lay-avatar">{usuario.nombre.charAt(0)}</span>
        <div className="lay-usuario-datos">
          <strong>{usuario.nombre}</strong>
          <small>{etiquetaRol(usuario.rol)}</small>
        </div>
        <button type="button" className="lay-salir" onClick={onCerrarSesion}>
          Salir
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
