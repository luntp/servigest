import test from "node:test"
import assert from "node:assert/strict"
import { transformarIndicadoresDashboard } from "../src/services/dashboard_service.js"

test("transformarIndicadoresDashboard rechaza datos sin estructura reconocida", () => {
  assert.equal(transformarIndicadoresDashboard(null), null)
  assert.equal(transformarIndicadoresDashboard("respuesta"), null)
})

test("transformarIndicadoresDashboard conserva datos estructurados conocidos", () => {
  const datos = { resumen: { total: 10 }, solicitudesPorEstado: [] }
  assert.equal(transformarIndicadoresDashboard(datos), datos)
})
