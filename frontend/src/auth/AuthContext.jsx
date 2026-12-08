import { useEffect, useMemo, useState } from "react"
import { clienteFetch, establecerToken } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"
import { AuthContext } from "./AuthContextValue.js"

const SESION_CLAVE = "servigest_sesion"

function leerSesionGuardada() {
  if (typeof window === "undefined") return null
  try {
    return JSON.parse(window.localStorage.getItem(SESION_CLAVE))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [sesionInicial] = useState(() => leerSesionGuardada())
  const [usuario, setUsuario] = useState(sesionInicial?.usuario || null)
  const [token, setToken] = useState(sesionInicial?.token || null)
  const [cargando, setCargando] = useState(Boolean(sesionInicial?.token))

  useEffect(() => {
    if (!sesionInicial?.token) {
      establecerToken(null)
      return
    }

    establecerToken(sesionInicial.token)
    clienteFetch(ENDPOINTS.auth.perfil)
      .then((respuesta) => {
        const perfil = respuesta?.data
        if (!perfil) throw new Error("No fue posible restaurar el perfil.")
        setUsuario(perfil)
        setToken(sesionInicial.token)
        window.localStorage.setItem(
          SESION_CLAVE,
          JSON.stringify({ token: sesionInicial.token, usuario: perfil })
        )
      })
      .catch(() => {
        establecerToken(null)
        setUsuario(null)
        setToken(null)
        window.localStorage.removeItem(SESION_CLAVE)
      })
      .finally(() => setCargando(false))
  }, [sesionInicial])

  const iniciarSesion = async (correo, clave) => {
    setCargando(true)
    try {
      const respuesta = await clienteFetch(ENDPOINTS.auth.login, {
        method: "POST",
        body: JSON.stringify({ correo, clave }),
      })
      const datos = respuesta?.data
      if (!datos?.token || !datos?.usuario) {
        throw new Error("La respuesta de inicio de sesión no contiene la sesión esperada.")
      }

      establecerToken(datos.token)
      setToken(datos.token)
      setUsuario(datos.usuario)
      window.localStorage.setItem(
        SESION_CLAVE,
        JSON.stringify({ token: datos.token, usuario: datos.usuario })
      )
      return { ok: true, usuario: datos.usuario }
    } catch (error) {
      return { ok: false, mensaje: error.message || "No fue posible iniciar sesión." }
    } finally {
      setCargando(false)
    }
  }

  const cerrarSesion = () => {
    establecerToken(null)
    setToken(null)
    setUsuario(null)
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SESION_CLAVE)
    }
  }

  const valor = useMemo(
    () => ({
      usuario,
      token,
      cargando,
      autenticado: Boolean(token && usuario),
      iniciarSesion,
      cerrarSesion,
    }),
    [usuario, token, cargando]
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
