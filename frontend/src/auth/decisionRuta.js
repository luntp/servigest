export function decidirAcceso(autenticado, cargando) {
  if (cargando) return "cargando"
  return autenticado ? "permitido" : "login"
}
