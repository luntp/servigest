import TarjetaIndicador from "./TarjetaIndicador.jsx"
import BarraIndicador from "./BarraIndicador.jsx"
import ListaVencimientos from "./ListaVencimientos.jsx"
import { useEffect, useState } from "react"
import { cargarIndicadoresDashboard } from "../../services/dashboard_service.js"
import { tonoEstado, tonoPrioridad } from "../../utils/formato.js"
import {
  cargaPorTecnico,
  contarPorEstado,
  contarPorPrioridad,
  resumenIndicadores,
  solicitudesVencidas,
} from "../../utils/indicadores.js"
import "./dashboard.css"

function Dashboard({ usuario, solicitudes, tecnicos, clientes, onNavegar }) {
  const [indicadoresApi, setIndicadoresApi] = useState(null)
  const [errorApi, setErrorApi] = useState(null)

  useEffect(() => {
    let activo = true
    cargarIndicadoresDashboard()
      .then((datos) => {
        if (activo) setIndicadoresApi(datos)
      })
      .catch((error) => {
        if (activo) setErrorApi(error)
      })
    return () => {
      activo = false
    }
  }, [])

  const resumen = resumenIndicadores(solicitudes)
  const estados = contarPorEstado(solicitudes)
  const prioridades = contarPorPrioridad(solicitudes)
  const cargas = cargaPorTecnico(solicitudes, tecnicos)
  const vencidas = solicitudesVencidas(solicitudes)

  const tonoCumplimiento =
    resumen.cumplimiento >= 80 ? "success" : resumen.cumplimiento >= 50 ? "warning" : "error"

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Panel de control</h2>
          <p className="ui-seccion-sub">
            Hola, {usuario.nombre}. Indicadores calculados desde {resumen.total} solicitudes
            registradas.
          </p>
        </div>
        <span className="dash-fecha">
          {errorApi ? "No fue posible obtener datos del servidor" : indicadoresApi ? "Datos obtenidos del servidor" : "Cargando datos del servidor"}
        </span>
      </div>

      <div className="dash-kpis">
        <TarjetaIndicador
          titulo="Solicitudes totales"
          valor={resumen.total}
          detalle={resumen.finalizadas + " finalizadas"}
          tono="info"
        />
        <TarjetaIndicador
          titulo="Abiertas"
          valor={resumen.abiertas}
          detalle="En atención o seguimiento"
          tono="warning"
        />
        <TarjetaIndicador
          titulo="Vencidas"
          valor={resumen.vencidas}
          detalle="Fuera del plazo comprometido"
          tono="error"
        />
        <TarjetaIndicador
          titulo="Cumplimiento de plazos"
          valor={resumen.cumplimiento + "%"}
          detalle={"Promedio de resolución: " + resumen.promedioHoras + " h"}
          tono={tonoCumplimiento}
        />
      </div>

      <div className="dash-columnas">
        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Solicitudes por estado</h3>
          <div className="dash-barras">
            {estados.map((estado) => (
              <BarraIndicador
                key={estado.valor}
                etiqueta={estado.etiqueta}
                total={estado.total}
                porcentaje={estado.porcentaje}
                tono={tonoEstado(estado.valor)}
              />
            ))}
          </div>
        </div>

        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Solicitudes por prioridad</h3>
          <div className="dash-barras">
            {prioridades.map((prioridad) => (
              <BarraIndicador
                key={prioridad.valor}
                etiqueta={prioridad.etiqueta}
                total={prioridad.total}
                porcentaje={prioridad.porcentaje}
                tono={tonoPrioridad(prioridad.valor)}
              />
            ))}
          </div>
        </div>

        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Carga por técnico</h3>
          <div className="dash-barras">
            {cargas.map((carga) => (
              <BarraIndicador
                key={carga.tecnicoId}
                etiqueta={carga.nombre + " (" + carga.activas + "/" + carga.maximo + ")"}
                total={carga.activas}
                porcentaje={carga.porcentaje}
                tono={carga.completa ? "error" : carga.porcentaje >= 75 ? "warning" : "success"}
              />
            ))}
          </div>
          <p className="ui-ayuda dash-nota">
            La carga considera solicitudes asignadas, en proceso y pendientes de información.
          </p>
        </div>

        <div className="ui-panel">
          <h3 className="ui-panel-titulo">Próximas a vencer y vencidas</h3>
          <ListaVencimientos
            vencidas={vencidas}
            clientes={clientes}
            onNavegar={onNavegar}
          />
        </div>
      </div>
    </section>
  )
}

export default Dashboard
