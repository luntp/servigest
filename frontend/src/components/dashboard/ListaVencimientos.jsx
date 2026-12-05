import Boton from "../ui/Boton.jsx"
import Badge from "../ui/Badge.jsx"
import { formatearFecha, etiquetaPrioridad, tonoPrioridad } from "../../utils/formato.js"
import "./dashboard.css"

function ListaVencimientos({ vencidas, clientes, onNavegar }) {
  if (vencidas.length === 0) {
    return (
      <p className="ui-ayuda">
        No hay solicitudes vencidas. Todas las atenciones están dentro del plazo.
      </p>
    )
  }

  return (
    <>
      <ul className="dash-vencidas">
        {vencidas.slice(0, 6).map((solicitud) => {
          const cliente = clientes.find((item) => item.id === solicitud.clienteId)
          return (
            <li key={solicitud.id} className="dash-vencida">
              <div className="dash-vencida-datos">
                <strong>{solicitud.codigo}</strong>
                <span>{cliente ? cliente.nombre : "Sin cliente"}</span>
              </div>
              <div className="dash-vencida-meta">
                <Badge
                  texto={etiquetaPrioridad(solicitud.prioridad)}
                  tono={tonoPrioridad(solicitud.prioridad)}
                />
                <span>{formatearFecha(solicitud.fechaLimite)}</span>
              </div>
            </li>
          )
        })}
      </ul>
      <Boton
        texto="Ver todas las solicitudes"
        tipo="secundario"
        pequeno
        onClick={() => onNavegar("solicitudes")}
      />
    </>
  )
}

export default ListaVencimientos
