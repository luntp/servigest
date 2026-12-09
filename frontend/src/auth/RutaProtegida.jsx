import Login from "../components/auth/Login.jsx"
import { decidirAcceso } from "./decisionRuta.js"

export default function RutaProtegida({
  autenticado,
  cargando,
  usuariosDemo,
  iniciarSesion,
  errorSesion,
  children,
}) {
  const acceso = decidirAcceso(autenticado, cargando)

  if (acceso === "cargando") {
    return <main className="app-contenido">Iniciando sesión...</main>
  }

  if (acceso === "login") {
    return (
      <Login
        usuarios={usuariosDemo}
        onIngresar={iniciarSesion}
        mensajeInicial={errorSesion}
      />
    )
  }

  return children
}
