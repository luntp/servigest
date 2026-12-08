import { useMemo, useState } from "react"
import { clienteFetch, establecerToken } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"
import { AuthContext } from "./AuthContextValue.js"

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [token, setToken] = useState(null)
  const [cargando, setCargando] = useState(false)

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

