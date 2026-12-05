import Badge from "../ui/Badge.jsx"
import Boton from "../ui/Boton.jsx"
import { etiquetaDisponibilidad, etiquetaRol } from "../../utils/formato.js"
import "./perfil.css"

function MiPerfil({ usuario, cliente, tecnico, especialidades, onCerrarSesion }) {
  const iniciales = usuario.nombre
    .split(" ")
    .filter(Boolean)
    .map((parte) => parte.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const especialidad = tecnico
    ? especialidades.find((item) => item.id === tecnico.especialidadId)
    : null

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Mi perfil</h2>
          <p className="ui-seccion-sub">Datos de la cuenta que tiene la sesión activa</p>
        </div>
      </div>

      <div className="ui-panel perfil-panel">
        <div className="perfil-cabecera">
          <span className="perfil-avatar">{iniciales}</span>
          <div>
            <h3 className="perfil-nombre">{usuario.nombre}</h3>
            <p className="perfil-correo">{usuario.correo}</p>
            <Badge texto={etiquetaRol(usuario.rol)} tono="info" />
          </div>
        </div>

        <hr className="ui-divisor" />

        <div className="ui-detalle-grid">
          <div>
            <span className="ui-dato-label">Rol</span>
            <span className="ui-dato-valor">{etiquetaRol(usuario.rol)}</span>
          </div>
          <div>
            <span className="ui-dato-label">Estado de la cuenta</span>
            <span className="ui-dato-valor">Activa</span>
          </div>

          {cliente && (
            <>
              <div>
                <span className="ui-dato-label">Empresa</span>
                <span className="ui-dato-valor">{cliente.nombre}</span>
              </div>
              <div>
                <span className="ui-dato-label">RUC</span>
                <span className="ui-dato-valor">{cliente.ruc}</span>
              </div>
              <div>
                <span className="ui-dato-label">Sede</span>
                <span className="ui-dato-valor">{cliente.sede}</span>
              </div>
              <div>
                <span className="ui-dato-label">Teléfono</span>
                <span className="ui-dato-valor">{cliente.telefono}</span>
              </div>
            </>
          )}

          {tecnico && (
            <>
              <div>
                <span className="ui-dato-label">Especialidad</span>
                <span className="ui-dato-valor">
                  {especialidad ? especialidad.nombre : "Sin especialidad"}
                </span>
              </div>
              <div>
                <span className="ui-dato-label">Disponibilidad</span>
                <span className="ui-dato-valor">
                  {etiquetaDisponibilidad(tecnico.disponibilidad)}
                </span>
              </div>
              <div>
                <span className="ui-dato-label">Carga máxima</span>
                <span className="ui-dato-valor">{tecnico.cargaMaxima} solicitudes</span>
              </div>
              <div>
                <span className="ui-dato-label">Teléfono</span>
                <span className="ui-dato-valor">{tecnico.telefono}</span>
              </div>
            </>
          )}
        </div>

        <hr className="ui-divisor" />

        <p className="ui-ayuda">
          La edición de datos personales se conectará al backend en la siguiente fase del
          proyecto. Por ahora el perfil es de solo lectura.
        </p>

        <div className="ui-acciones">
          <Boton texto="Cerrar sesión" tipo="peligro" onClick={onCerrarSesion} />
        </div>
      </div>
    </section>
  )
}

export default MiPerfil
