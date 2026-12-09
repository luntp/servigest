import { useEffect, useState } from "react"
import { cargarIndicadoresDashboard } from "../../services/dashboard_service.js"
import EmptyState from "../ui/EmptyState.jsx"
import "./dashboard.css"

function Dashboard({ usuario }) {
  const [indicadoresApi, setIndicadoresApi] = useState(null)
  const [errorApi, setErrorApi] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    cargarIndicadoresDashboard()
      .then((datos) => {
        if (activo) setIndicadoresApi(datos)
      })
      .catch((error) => {
        if (activo) setErrorApi(error)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Panel de control</h2>
          <p className="ui-seccion-sub">Hola, {usuario.nombre}.</p>
        </div>
      </div>
      {cargando && (
        <EmptyState titulo="Cargando indicadores" mensaje="Consultando el dashboard al servidor." />
      )}
      {!cargando && errorApi && (
        <EmptyState
          titulo="No fue posible cargar el dashboard"
          mensaje={errorApi.message || "El servidor no respondió correctamente."}
        />
      )}
      {!cargando && !errorApi && indicadoresApi === null && (
        <EmptyState
          titulo="El dashboard no entregó datos"
          mensaje="Damian debe completar el endpoint de indicadores."
        />
      )}
      {!cargando && !errorApi && indicadoresApi && (
        <div className="dash-kpis">
          {Object.entries(indicadoresApi).map(([nombre, valor]) => (
            <article className="ui-panel" key={nombre}>
              <h3 className="ui-panel-titulo">{nombre}</h3>
              <p>
                {valor === null || valor === undefined
                  ? "—"
                  : typeof valor === "object"
                    ? JSON.stringify(valor)
                    : String(valor)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Dashboard
