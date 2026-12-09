export const CLAVE_SESION = "servigest_sesion"

export function leerSesion(storage = globalThis.localStorage) {
  try {
    const sesion = JSON.parse(storage.getItem(CLAVE_SESION))
    if (typeof sesion?.token === "string" && sesion.token && sesion.usuario) {
      return sesion
    }
    storage.removeItem(CLAVE_SESION)
  } catch {
    storage?.removeItem(CLAVE_SESION)
  }
  return null
}

export function guardarSesion(token, usuario, storage = globalThis.localStorage) {
  storage.setItem(CLAVE_SESION, JSON.stringify({ token, usuario }))
}

export function borrarSesion(storage = globalThis.localStorage) {
  storage.removeItem(CLAVE_SESION)
}
