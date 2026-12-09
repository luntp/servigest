import { useEffect, useMemo, useState } from "react"
import { establecerToken } from "../api/cliente.js"
import { AuthContext } from "./AuthContextValue.js"
import { iniciarSesionApi, obtenerPerfilApi } from "./authService.js"
import { borrarSesion, guardarSesion, leerSesion } from "./sesion.js"

export function AuthProvider({ children }) {
  const [sesionInicial] = useState(() =>
    typeof window === "undefined" ? null : leerSesion(window.localStorage)
  )
  const [usuario, setUsuario] = useState(sesionInicial?.usuario || null)
  const [token, setToken] = useState(sesionInicial?.token || null)
  const [cargando, setCargando] = useState(Boolean(sesionInicial?.token))
  const [errorSesion, setErrorSesion] = useState("")

  useEffect(() => {
    if (!sesionInicial?.token) {
      establecerToken(null)
      return
    }

    let activo = true
    establecerToken(sesionInicial.token)
    obtenerPerfilApi()
      .then((perfil) => {
        if (!activo) return
        setUsuario(perfil)
        setToken(sesionInicial.token)
        guardarSesion(sesionInicial.token, perfil)
      })
      .catch((error) => {
        if (!activo) return
        establecerToken(null)
        setUsuario(null)
        setToken(null)
        borrarSesion()
        setErrorSesion(error.message || "La sesión guardada ya no es válida.")
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [sesionInicial])

  const iniciarSesion = async (correo, clave) => {
    setCargando(true)
    setErrorSesion("")
    try {
      const datos = await iniciarSesionApi(correo, clave)
      guardarSesion(datos.token, datos.usuario)
      establecerToken(datos.token)
      setToken(datos.token)
      setUsuario(datos.usuario)
      return { ok: true, usuario: datos.usuario }
    } catch (error) {
      const mensaje = error.message || "No fue posible iniciar sesión."
      setErrorSesion(mensaje)
      return { ok: false, mensaje }
    } finally {
      setCargando(false)
    }
  }

  const cerrarSesion = () => {
    establecerToken(null)
    setToken(null)
    setUsuario(null)
    setErrorSesion("")
    borrarSesion()
  }

  const valor = useMemo(
    () => ({
      usuario,
      token,
      cargando,
      errorSesion,
      autenticado: Boolean(token && usuario),
      iniciarSesion,
      cerrarSesion,
    }),
    [usuario, token, cargando, errorSesion]
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
