import { useState } from "react"
import { etiquetaRol } from "../../utils/formato.js"
import "./Login.css"

function Login({ usuarios, onIngresar, mensajeInicial = "" }) {
  const [correo, setCorreo] = useState("")
  const [clave, setClave] = useState("")
  const [error, setError] = useState(mensajeInicial)

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    const resultado = await onIngresar(correo, clave)
    if (!resultado.ok) setError(resultado.mensaje)
  }

  const usarDemo = (usuario) => {
    setCorreo(usuario.correo)
    setClave(usuario.clave)
    setError("")
  }

  return (
    <div className="auth-pagina">
      <div className="auth-panel">
        <div className="auth-marca">
          <span className="auth-logo">SG</span>
          <div>
            <strong>ServiGest Ecuador</strong>
            <p>Gestión de solicitudes de servicio técnico</p>
          </div>
        </div>

        <h1 className="auth-titulo">Iniciar sesión</h1>
        <p className="auth-sub">
          Ingresa con tu cuenta para gestionar solicitudes, técnicos y clientes.
        </p>

        <form className="auth-form" onSubmit={manejarEnvio}>
          <div className="ui-campo">
            <label className="ui-label" htmlFor="auth-correo">
              Correo electrónico
            </label>
            <input
              id="auth-correo"
              className="ui-input"
              type="email"
              value={correo}
              onChange={(evento) => {
                setCorreo(evento.target.value)
                setError("")
              }}
              placeholder="usuario@servigest.ec"
              aria-label="Correo electrónico"
            />
          </div>

          <div className="ui-campo">
            <label className="ui-label" htmlFor="auth-clave">
              Contraseña
            </label>
            <input
              id="auth-clave"
              className="ui-input"
              type="password"
              value={clave}
              onChange={(evento) => {
                setClave(evento.target.value)
                setError("")
              }}
              placeholder="••••"
              aria-label="Contraseña"
            />
          </div>

          {error && <p className="ui-alerta ui-alerta-error">{error}</p>}

          <button type="submit" className="ui-boton ui-boton-primario auth-boton">
            Ingresar
          </button>
        </form>

        <div className="auth-demo">
          <p className="auth-demo-titulo">Usuarios de demostración</p>
          <div className="auth-demo-lista">
            {usuarios.map((usuario) => (
              <button
                key={usuario.id}
                type="button"
                className="auth-demo-item"
                onClick={() => usarDemo(usuario)}
              >
                <strong>{etiquetaRol(usuario.rol)}</strong>
                <span>{usuario.correo}</span>
              </button>
            ))}
          </div>
          <p className="auth-demo-nota">
            Haz clic en un usuario para completar los datos. Clave para todos: <strong>1234</strong>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
