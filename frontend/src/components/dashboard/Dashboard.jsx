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
        <pre className="ui-panel">{JSON.stringify(indicadoresApi, null, 2)}</pre>
      )}
    </section>
  )
}

export default Dashboard
