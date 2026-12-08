import test from "node:test"
import assert from "node:assert/strict"
import { transformarIndicadoresDashboard } from "../src/services/dashboard_service.js"
import { clienteFetch, establecerToken } from "../src/api/cliente.js"
import { puedeVer } from "../src/utils/permisos.js"
import { combinarNotificaciones } from "../src/hooks/useNotificaciones.js"

test("transformarIndicadoresDashboard rechaza datos sin estructura reconocida", () => {
  assert.equal(transformarIndicadoresDashboard(null), null)
  assert.equal(transformarIndicadoresDashboard("respuesta"), null)
})

test("transformarIndicadoresDashboard conserva datos estructurados conocidos", () => {
  const datos = { resumen: { total: 10 }, solicitudesPorEstado: [] }
  assert.equal(transformarIndicadoresDashboard(datos), datos)
})

test("transformarIndicadoresDashboard rechaza arreglos y objetos vacíos", () => {
  assert.equal(transformarIndicadoresDashboard([]), null)
  assert.equal(transformarIndicadoresDashboard({}), null)
})

test("clienteFetch procesa una respuesta exitosa", async () => {
  const fetchOriginal = globalThis.fetch
  establecerToken("token-prueba")
  globalThis.fetch = async () => new Response(
    JSON.stringify({ success: true, data: { ok: true } }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  )

  try {
    const respuesta = await clienteFetch("/prueba")
    assert.equal(respuesta.data.ok, true)
  } finally {
    establecerToken(null)
    globalThis.fetch = fetchOriginal
  }
})

test("clienteFetch transforma un error HTTP", async () => {
  const fetchOriginal = globalThis.fetch
  globalThis.fetch = async () => new Response(
    JSON.stringify({ error: { code: "ERROR_PRUEBA", message: "Falló la petición" } }),
    { status: 400, headers: { "Content-Type": "application/json" } }
  )

  try {
    await assert.rejects(
      () => clienteFetch("/prueba"),
      (error) => error.codigo === "ERROR_PRUEBA" && error.status === 400
    )
  } finally {
    globalThis.fetch = fetchOriginal
  }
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
