import { clienteFetch } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"

export async function iniciarSesionApi(correo, clave) {
  const respuesta = await clienteFetch(ENDPOINTS.auth.login, {
    method: "POST",
    body: JSON.stringify({ correo, clave }),
  })
  const sesion = respuesta?.data
  if (!sesion?.token || !sesion?.usuario) {
    throw new Error("La respuesta de inicio de sesión no contiene la sesión esperada.")
  }
  return sesion
}

export async function obtenerPerfilApi() {
  const respuesta = await clienteFetch(ENDPOINTS.auth.perfil)
  if (!respuesta?.data) {
    throw new Error("La respuesta de perfil no contiene los datos esperados.")
  }
  return respuesta.data
}
