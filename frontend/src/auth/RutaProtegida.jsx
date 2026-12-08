import Login from "../components/auth/Login.jsx"

export default function RutaProtegida({
  autenticado,
  cargando,
  usuariosDemo,
  iniciarSesion,
  children,
}) {
  if (cargando) {
    return <main className="app-contenido">Iniciando sesión...</main>
  }

  if (!autenticado) {
    return <Login usuarios={usuariosDemo} onIngresar={iniciarSesion} />
  }

  return children
}
