import { useCallback, useEffect, useState } from "react"
import { API_URL, clienteFetch, obtenerToken } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"

export function combinarNotificaciones(locales, recibidas) {
  const porId = new Map()
  const sinId = []
  const entradas = [
    ...(Array.isArray(locales) ? locales : []),
    ...(Array.isArray(recibidas) ? recibidas : []),
  ]
  entradas.forEach((notificacion) => {
    if (notificacion?.id === undefined) {
      sinId.push(notificacion)
    } else {
      porId.set(notificacion.id, notificacion)
    }
  })
  return [...porId.values(), ...sinId]
}

export function useNotificaciones() {
  const token = obtenerToken()
  const [notificaciones, setNotificaciones] = useState([])
  const [errorApi, setErrorApi] = useState(null)
  const [cargando, setCargando] = useState(Boolean(token))
  const [estadoConexion, setEstadoConexion] = useState(token ? "conectando" : "sin sesión")

  useEffect(() => {
    if (!token) {
      setNotificaciones([])
      setCargando(false)
      setEstadoConexion("sin sesión")
      return undefined
    }

    let activo = true
    setCargando(true)

    clienteFetch(ENDPOINTS.notificaciones.listado)
      .then((respuesta) => {
        if (!activo) return
        const datos = respuesta?.data
        if (Array.isArray(datos)) {
          setNotificaciones(datos)
          setErrorApi(null)
        } else {
          setErrorApi(new Error("La respuesta de notificaciones no contiene una lista."))
        }
      })
      .catch((error) => {
        if (activo) setErrorApi(error)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    const stream = new EventSource(`${API_URL}/notificaciones/stream?token=${encodeURIComponent(token)}`)

    stream.addEventListener("conectado", () => {
      setEstadoConexion("conectado")
    })

    stream.addEventListener("notificacion", (evento) => {
      try {
        const nueva = JSON.parse(evento.data)
        setNotificaciones((actuales) => combinarNotificaciones(actuales, [nueva]))
      } catch (error) {
        setErrorApi(new Error("No se pudo leer una notificación del stream."))
      }
    })

    stream.onerror = () => {
      setEstadoConexion("reconectando")
    }

    return () => {
      activo = false
      stream.close()
    }
  }, [token])

  const marcarLeida = useCallback(async (id) => {
    try {
      await clienteFetch(`/notificaciones/${id}/leida`, { method: "PATCH" })
      setNotificaciones((actuales) =>
        actuales.map((notificacion) =>
          notificacion.id === id ? { ...notificacion, leida: true } : notificacion
        )
      )
    } catch (error) {
      setErrorApi(error)
    }
  }, [])

  return { notificaciones, errorApi, cargando, estadoConexion, marcarLeida }
}