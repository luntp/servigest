import { useState } from "react"
import Badge from "../ui/Badge.jsx"
import Boton from "../ui/Boton.jsx"
import { clienteFetch } from "../../api/cliente.js"
import { ENDPOINTS } from "../../api/endpoints.js"
import { etiquetaDisponibilidad, etiquetaRol } from "../../utils/formato.js"
import "./perfil.css"

const CLAVE_VACIA = { claveActual: "", claveNueva: "" }

function MiPerfil({ usuario, cliente, tecnico, especialidades, onCerrarSesion }) {
  const [formularioClave, setFormularioClave] = useState(CLAVE_VACIA)
  const [mensajeClave, setMensajeClave] = useState("")
  const [errorClave, setErrorClave] = useState("")
  const [guardandoClave, setGuardandoClave] = useState(false)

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

  const handleClave = (evento) => {
    const { name, value } = evento.target
    setFormularioClave((previo) => ({ ...previo, [name]: value }))
  }

  const cambiarClave = async (evento) => {
    evento.preventDefault()
    setMensajeClave("")
    setErrorClave("")
    setGuardandoClave(true)

    try {
      await clienteFetch(ENDPOINTS.auth.clave, {
        method: "PATCH",
        body: JSON.stringify(formularioClave),
      })
      setMensajeClave("Clave actualizada correctamente.")
      setFormularioClave(CLAVE_VACIA)
    } catch (error) {
      setErrorClave(error.message || "No se pudo cambiar la clave.")
    } finally {
      setGuardandoClave(false)
    }
  }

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

        <h3 className="ui-panel-titulo">Cambiar clave</h3>
        <form className="perfil-clave" onSubmit={cambiarClave}>
          <div className="perfil-clave-campos">
            <label className="perfil-clave-campo">
              Clave actual
              <input
                type="password"
                name="claveActual"
                value={formularioClave.claveActual}
                onChange={handleClave}
                autoComplete="current-password"
                required
              />
            </label>
            <label className="perfil-clave-campo">
              Clave nueva
              <input
                type="password"
                name="claveNueva"
                value={formularioClave.claveNueva}
                onChange={handleClave}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </label>
            <button type="submit" className="btn btn-primary btn-sm" disabled={guardandoClave}>
              {guardandoClave ? "Guardando..." : "Actualizar clave"}
            </button>
          </div>
          {mensajeClave && <p className="perfil-clave-ok" role="status">{mensajeClave}</p>}
          {errorClave && <p className="perfil-clave-error" role="alert">{errorClave}</p>}
          <p className="ui-ayuda">
            La clave nueva debe tener al menos 6 caracteres. Si olvidó su clave, un administrador
            puede restablecerla desde el módulo de seguridad.
          </p>
        </form>

        <hr className="ui-divisor" />

        <div className="ui-acciones">
          <Boton texto="Cerrar sesión" tipo="peligro" onClick={onCerrarSesion} />
        </div>
      </div>
    </section>
  )
}

export default MiPerfil
