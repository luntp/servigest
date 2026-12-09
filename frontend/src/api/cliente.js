const entorno = typeof import.meta.env === "object" ? import.meta.env : {}
export const API_URL = (entorno.VITE_API_URL || "http://localhost:3000/api").replace(/\/$/, "")

let tokenAutenticacion = null

export function establecerToken(token) {
  tokenAutenticacion = token
}

export function obtenerToken() {
  return tokenAutenticacion
}

export async function clienteFetch(ruta, opciones = {}) {
  const url = ruta.startsWith("http") ? ruta : `${API_URL}${ruta.startsWith("/") ? ruta : `/${ruta}`}`
  const headers = new Headers(opciones.headers || {})

  if (!headers.has("Accept")) headers.set("Accept", "application/json")
  if (opciones.body && !(opciones.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  if (tokenAutenticacion && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${tokenAutenticacion}`)
  }

  let respuesta
  try {
    respuesta = await fetch(url, { ...opciones, headers })
  } catch {
    throw new Error("No fue posible conectar con el servidor.")
  }

  const contenidoTipo = respuesta.headers.get("content-type") || ""
  let cuerpo = null
  let errorJson = null
  if (respuesta.status !== 204) {
    if (contenidoTipo.includes("application/json")) {
      try {
        cuerpo = await respuesta.json()
      } catch (error) {
        errorJson = error
      }
    } else {
      cuerpo = await respuesta.text()
      if (cuerpo === "") cuerpo = null
    }
  }

  if (!respuesta.ok) {
    const codigo = cuerpo?.error?.code || `HTTP_${respuesta.status}`
    const mensaje = cuerpo?.error?.message || cuerpo?.message || `Error HTTP ${respuesta.status}`
    const error = new Error(mensaje)
    error.codigo = codigo
    error.status = respuesta.status
    throw error
  }

  if (errorJson) {
    const error = new Error("La respuesta exitosa del servidor no contiene JSON válido.")
    error.status = respuesta.status
    throw error
  }

  return cuerpo
}
