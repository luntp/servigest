import { useEffect, useState } from "react"
import TarjetaIndicador from "./TarjetaIndicador.jsx"
import BarraIndicador from "./BarraIndicador.jsx"
import EvolucionSolicitudes from "./EvolucionSolicitudes.jsx"
import EmptyState from "../ui/EmptyState.jsx"
import { cargarIndicadoresDashboard } from "../../services/dashboard_service.js"
import {
  etiquetaEstado,
  etiquetaPrioridad,
  tonoEstado,
  tonoPrioridad,
} from "../../utils/formato.js"
import "./dashboard.css"

const FILTROS_VACIOS = { desde: "", hasta: "" }

function Dashboard({ usuario }) {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [aplicados, setAplicados] = useState(FILTROS_VACIOS)

  useEffect(() => {
    let activo = true
    setCargando(true)
    setError(null)
    cargarIndicadoresDashboard(aplicados)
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
  }, [aplicados])

  const handleFiltro = (evento) => {
    const { name, value } = evento.target
    setFiltros((previo) => ({ ...previo, [name]: value }))
  }

  const aplicarFiltros = (evento) => {
    evento.preventDefault()
    setAplicados(filtros)
  }

  const limpiarFiltros = () => {
    setFiltros(FILTROS_VACIOS)
    setAplicados(FILTROS_VACIOS)
  }

  const formulario = (
    <form className="dash-filtros" onSubmit={aplicarFiltros}>
      <label>
        Desde
        <input type="date" name="desde" value={filtros.desde} onChange={handleFiltro} />
      </label>
      <label>
        Hasta
        <input type="date" name="hasta" value={filtros.hasta} onChange={handleFiltro} />
      </label>
      <button type="submit" className="btn btn-primary btn-sm">Filtrar</button>
      <button type="button" className="btn btn-secondary btn-sm" onClick={limpiarFiltros}>
        Limpiar
      </button>
    </form>
  )

  if (cargando) {
    return (
      <section>
        <div className="ui-seccion">
          <div>
            <h2 className="ui-seccion-titulo">Panel de control</h2>
            <p className="ui-seccion-sub">Indicadores calculados desde la base de datos</p>
          </div>
        </div>
        {formulario}
        <EmptyState
          titulo="Cargando dashboard"
          mensaje="Consultando los indicadores al servidor."
        />
      </section>
    )
  }

  if (error) {
    return (
      <section>
        <div className="ui-seccion">
          <div>
            <h2 className="ui-seccion-titulo">Panel de control</h2>
            <p className="ui-seccion-sub">Indicadores calculados desde la base de datos</p>
          </div>
        </div>
        {formulario}
        <EmptyState
          titulo="No fue posible cargar el dashboard"
          mensaje={error.message || "El servidor no respondió correctamente."}
        />
      </section>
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
        <span className="dash-fecha">
          {datos.filtros && (datos.filtros.desde || datos.filtros.hasta)
            ? "Del " + (datos.filtros.desde || "inicio") + " al " + (datos.filtros.hasta || "hoy")
            : "Indicadores del sistema"}
        </span>
      </div>

      {formulario}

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

        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Evolución de solicitudes registradas</h3>
          <EvolucionSolicitudes datos={datos.evolucion} />
          <p className="ui-ayuda dash-nota">
            Cantidad de solicitudes registradas por día. Sin fechas seleccionadas muestra los
            últimos 30 días.
          </p>
        </div>
      </div>
    </section>
  )
}

export default Dashboard
