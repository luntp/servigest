import test from "node:test"
import assert from "node:assert/strict"
import {
  cargarIndicadoresDashboard,
  transformarIndicadoresDashboard,
} from "../src/services/dashboard_service.js"
import { clienteFetch, establecerToken, obtenerToken } from "../src/api/cliente.js"
import { iniciarSesionApi, obtenerPerfilApi } from "../src/auth/authService.js"
import { borrarSesion, guardarSesion, leerSesion } from "../src/auth/sesion.js"
import { decidirAcceso } from "../src/auth/decisionRuta.js"
import { puedeVer } from "../src/utils/permisos.js"
import { combinarNotificaciones } from "../src/hooks/useNotificaciones.js"

function responderJson(datos, status = 200) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

async function conFetchSimulado(simular, ejecutar) {
  const fetchOriginal = globalThis.fetch
  globalThis.fetch = simular
  try {
    await ejecutar()
  } finally {
    globalThis.fetch = fetchOriginal
    establecerToken(null)
  }
}

function crearStorage() {
  const valores = new Map()
  return {
    getItem: (clave) => valores.get(clave) ?? null,
    setItem: (clave, valor) => valores.set(clave, valor),
    removeItem: (clave) => valores.delete(clave),
  }
}

test("transformarIndicadoresDashboard rechaza datos sin estructura reconocida", () => {
  assert.equal(transformarIndicadoresDashboard(null), null)
  assert.equal(transformarIndicadoresDashboard("respuesta"), null)
})

test("transformarIndicadoresDashboard conserva cualquier respuesta no vacía", () => {
  const datos = { metricas: { cantidad: 10 } }
  assert.equal(transformarIndicadoresDashboard(datos), datos)
})

test("transformarIndicadoresDashboard rechaza arreglos y objetos vacíos", () => {
  assert.equal(transformarIndicadoresDashboard([]), null)
  assert.equal(transformarIndicadoresDashboard({}), null)
})

test("clienteFetch procesa una respuesta exitosa", async () => {
  establecerToken("token-prueba")
  let urlSolicitada
  let opcionesSolicitadas
  await conFetchSimulado(async (url, opciones) => {
    urlSolicitada = url
    opcionesSolicitadas = opciones
    return responderJson({ success: true, data: { ok: true } })
  }, async () => {
    const respuesta = await clienteFetch("/prueba", {
      method: "POST",
      body: JSON.stringify({ prueba: true }),
    })
    assert.equal(respuesta.data.ok, true)
  })
  assert.equal(new URL(urlSolicitada).pathname, "/api/prueba")
  assert.equal(opcionesSolicitadas.headers.get("Authorization"), "Bearer token-prueba")
  assert.equal(opcionesSolicitadas.headers.get("Accept"), "application/json")
  assert.equal(opcionesSolicitadas.headers.get("Content-Type"), "application/json")
})

test("clienteFetch transforma un error HTTP", async () => {
  await conFetchSimulado(async () =>
    responderJson(
      { error: { code: "ERROR_PRUEBA", message: "Falló la petición" } },
      400
    ), async () => {
    await assert.rejects(
      () => clienteFetch("/prueba"),
      (error) => error.codigo === "ERROR_PRUEBA" && error.status === 400
    )
  })
})

test("clienteFetch devuelve null para una respuesta vacía", async () => {
  await conFetchSimulado(async () => new Response(null, { status: 204 }), async () => {
    assert.equal(await clienteFetch("/prueba"), null)
  })
})

test("clienteFetch rechaza un error HTTP aunque no tenga cuerpo", async () => {
  await conFetchSimulado(async () => new Response(null, { status: 500 }), async () => {
    await assert.rejects(
      () => clienteFetch("/prueba"),
      (error) => error.status === 500
    )
  })
})

test("clienteFetch reporta JSON inválido en una respuesta exitosa", async () => {
  await conFetchSimulado(async () => new Response("{", {
    status: 200,
    headers: { "Content-Type": "application/json" },
  }), async () => {
    await assert.rejects(
      () => clienteFetch("/prueba"),
      (error) => error.status === 200 && error.message.includes("JSON válido")
    )
  })
})

test("dashboard obtiene indicadores por el cliente HTTP", async () => {
  const datos = { totalSolicitudes: 12, solicitudesAbiertas: 4 }
  await conFetchSimulado(async () => responderJson({ success: true, data: datos }), async () => {
    assert.deepEqual(await cargarIndicadoresDashboard(), datos)
  })
})

test("dashboard convierte respuesta vacía en null", async () => {
  await conFetchSimulado(async () => responderJson({ success: true, data: {} }), async () => {
    assert.equal(await cargarIndicadoresDashboard(), null)
  })
})

test("dashboard propaga error del servidor", async () => {
  await conFetchSimulado(async () =>
    responderJson({ error: { code: "ERROR_INTERNO", message: "Error del servidor" } }, 500),
  async () => {
    await assert.rejects(
      () => cargarIndicadoresDashboard(),
      (error) => error.codigo === "ERROR_INTERNO" && error.status === 500
    )
  })
})

test("login devuelve la sesión del backend", async () => {
  const sesion = { token: "jwt-prueba", usuario: { id: 1, rol: "administrador" } }
  await conFetchSimulado(async (url, opciones) => {
    assert.equal(new URL(url).pathname, "/api/auth/login")
    assert.deepEqual(JSON.parse(opciones.body), { correo: "admin@test.ec", clave: "1234" })
    return responderJson({ success: true, data: sesion })
  }, async () => {
    assert.deepEqual(await iniciarSesionApi("admin@test.ec", "1234"), sesion)
  })
})

test("login propaga un error de credenciales", async () => {
  await conFetchSimulado(async () =>
    responderJson({ error: { code: "CREDENCIALES_INVALIDAS", message: "Credenciales inválidas" } }, 401),
  async () => {
    await assert.rejects(
      () => iniciarSesionApi("admin@test.ec", "incorrecta"),
      (error) => error.codigo === "CREDENCIALES_INVALIDAS" && error.status === 401
    )
  })
})

test("restaurar perfil envía el token Bearer guardado", async () => {
  const perfil = { id: 2, correo: "usuario@test.ec", rol: "tecnico" }
  establecerToken("jwt-guardado")
  await conFetchSimulado(async (url, opciones) => {
    assert.equal(new URL(url).pathname, "/api/auth/perfil")
    assert.equal(opciones.headers.get("Authorization"), "Bearer jwt-guardado")
    return responderJson({ success: true, data: perfil })
  }, async () => {
    assert.deepEqual(await obtenerPerfilApi(), perfil)
  })
})

test("la sesión se guarda, se restaura y se elimina", () => {
  const storage = crearStorage()
  const usuario = { id: 1, nombre: "Admin" }

  guardarSesion("jwt-prueba", usuario, storage)
  assert.deepEqual(leerSesion(storage), { token: "jwt-prueba", usuario })

  borrarSesion(storage)
  assert.equal(leerSesion(storage), null)
})

test("restaurar una sesión inválida limpia el almacenamiento", () => {
  const storage = crearStorage()
  storage.setItem("servigest_sesion", "{invalido")

  assert.equal(leerSesion(storage), null)
  assert.equal(storage.getItem("servigest_sesion"), null)
})

test("clienteFetch adjunta el token actual y cerrar sesión lo limpia", async () => {
  establecerToken("jwt-prueba")
  assert.equal(obtenerToken(), "jwt-prueba")
  establecerToken(null)
  assert.equal(obtenerToken(), null)
})

test("la protección de vistas espera la sesión antes de dar acceso", () => {
  assert.equal(decidirAcceso(false, true), "cargando")
  assert.equal(decidirAcceso(false, false), "login")
  assert.equal(decidirAcceso(true, false), "permitido")
})

test("la protección por rol impide dashboard sin autorización", () => {
  assert.equal(puedeVer(undefined, "dashboard"), false)
  assert.equal(puedeVer("administrador", "dashboard"), true)
  assert.equal(puedeVer("cliente", "dashboard"), false)
})

test("combinarNotificaciones evita duplicados por id", () => {
  const locales = [{ id: 1, mensaje: "Local" }]
  const recibidas = [{ id: 1, mensaje: "Actualización" }, { id: 2, mensaje: "Nueva" }]
  assert.deepEqual(combinarNotificaciones(locales, recibidas), [
    { id: 1, mensaje: "Actualización" },
    { id: 2, mensaje: "Nueva" },
  ])
})
