export const VISTAS = [
  { valor: "dashboard", etiqueta: "Dashboard" },
  { valor: "solicitudes", etiqueta: "Solicitudes" },
  { valor: "clientes", etiqueta: "Clientes" },
  { valor: "tecnicos", etiqueta: "Técnicos" },
  { valor: "catalogos", etiqueta: "Especialidades" },
  { valor: "notificaciones", etiqueta: "Notificaciones" },
  { valor: "perfil", etiqueta: "Mi perfil" },
]

const MENU_ADMIN = [
  "dashboard",
  "solicitudes",
  "clientes",
  "tecnicos",
  "catalogos",
  "notificaciones",
  "perfil",
]

export const MENU_POR_ROL = {
  administrador: MENU_ADMIN,
  coordinador: ["dashboard", "solicitudes", "notificaciones", "perfil"],
  tecnico: ["solicitudes", "notificaciones", "perfil"],
  cliente: ["solicitudes", "notificaciones", "perfil"],
}

export function puedeVer(rol, vista) {
  const menu = MENU_POR_ROL[rol] || []
  return menu.includes(vista)
}

export function etiquetaVista(valor) {
  const vista = VISTAS.find((item) => item.valor === valor)
  return vista ? vista.etiqueta : "ServiGest"
}
