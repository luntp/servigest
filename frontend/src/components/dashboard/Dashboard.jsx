import { useEffect, useState } from "react"
import TarjetaIndicador from "./TarjetaIndicador.jsx"
import BarraIndicador from "./BarraIndicador.jsx"
import EmptyState from "../ui/EmptyState.jsx"
import { cargarIndicadoresDashboard } from "../../services/dashboard_service.js"
import {
  etiquetaEstado,
  etiquetaPrioridad,
  tonoEstado,
  tonoPrioridad,
} from "../../utils/formato.js"
import "./dashboard.css"

function Dashboard({ usuario }) {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    setCargando(true)
    cargarIndicadoresDashboard()
      .then((respuesta) => {
        if (activo) setDatos(respuesta)
      })
      .catch((errorCarga) => {
        if (activo) setError(errorCarga)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  if (cargando) {
    return (
      <EmptyState
        titulo="Cargando dashboard"
        mensaje="Consultando los indicadores al servidor."
      />
    )
  }

  if (error) {
    return (
      <EmptyState
        titulo="No fue posible cargar el dashboard"
        mensaje={error.message || "El servidor no respondió correctamente."}
      />
    )
  }

  if (!datos) {
    return (
      <EmptyState
        titulo="El dashboard no entregó datos"
        mensaje="Revisa el endpoint de indicadores."
      />
    )
  }

  const totalEstado = datos.porEstado.reduce((total, fila) => total + fila.total, 0) || 1
  const totalPrioridad = datos.porPrioridad.reduce((total, fila) => total + fila.total, 0) || 1
  const tonoCumplimiento =
    datos.cumplimiento >= 80 ? "success" : datos.cumplimiento >= 50 ? "warning" : "error"

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Panel de control</h2>
          <p className="ui-seccion-sub">
            Hola, {usuario.nombre}. Indicadores calculados desde {datos.totalSolicitudes}{" "}
            solicitudes registradas.
          </p>
        </div>
        <span className="dash-fecha">Datos en vivo desde MySQL</span>
      </div>

      <div className="dash-kpis">
        <TarjetaIndicador
          titulo="Solicitudes totales"
          valor={datos.totalSolicitudes}
          detalle={datos.finalizadas + " finalizadas"}
          tono="info"
        />
        <TarjetaIndicador
          titulo="Abiertas"
          valor={datos.abiertas}
          detalle="En atención o seguimiento"
          tono="warning"
        />
        <TarjetaIndicador
          titulo="Vencidas"
          valor={datos.vencidas}
          detalle={datos.proximasAVencer + " vencen en 24 h"}
          tono="error"
        />
        <TarjetaIndicador
          titulo="Cumplimiento de plazos"
          valor={datos.cumplimiento + "%"}
          detalle={"Promedio de resolución: " + datos.promedioHoras + " h"}
          tono={tonoCumplimiento}
        />
      </div>

      <div className="dash-columnas">
        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Solicitudes por estado</h3>
          <div className="dash-barras">
            {datos.porEstado.map((fila) => (
              <BarraIndicador
                key={fila.estado}
                etiqueta={etiquetaEstado(fila.estado)}
                total={fila.total}
                porcentaje={Math.round((fila.total * 100) / totalEstado)}
                tono={tonoEstado(fila.estado)}
              />
            ))}
          </div>
        </div>

        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Solicitudes por prioridad</h3>
          <div className="dash-barras">
            {datos.porPrioridad.map((fila) => (
              <BarraIndicador
                key={fila.prioridad}
                etiqueta={etiquetaPrioridad(fila.prioridad)}
                total={fila.total}
                porcentaje={Math.round((fila.total * 100) / totalPrioridad)}
                tono={tonoPrioridad(fila.prioridad)}
              />
            ))}
          </div>
        </div>

        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Carga por técnico</h3>
          <div className="dash-barras">
            {datos.cargaPorTecnico.map((fila) => {
              const porcentaje = fila.maximo > 0
                ? Math.min(100, Math.round((fila.activas * 100) / fila.maximo))
                : 0
              const tono = porcentaje >= 100 ? "error" : porcentaje >= 75 ? "warning" : "success"
              return (
                <BarraIndicador
                  key={fila.tecnicoId}
                  etiqueta={fila.nombre + " (" + fila.activas + "/" + fila.maximo + ")"}
                  total={fila.activas}
                  porcentaje={porcentaje}
                  tono={tono}
                />
              )
            })}
          </div>
          <p className="ui-ayuda dash-nota">
            La carga considera solicitudes asignadas, en proceso y pendientes de información.
          </p>
        </div>
      </div>
    </section>
  )
}

export default Dashboard