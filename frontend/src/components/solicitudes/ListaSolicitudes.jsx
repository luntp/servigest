import { useState } from "react"
import Badge from "../ui/Badge.jsx"
import Boton from "../ui/Boton.jsx"
import EmptyState from "../ui/EmptyState.jsx"
import FormularioSolicitud from "./FormularioSolicitud.jsx"
import DetalleSolicitud from "./DetalleSolicitud.jsx"
import {
  ESTADOS_SOLICITUD,
  etiquetaEstado,
  etiquetaPrioridad,
  formatearFecha,
  tonoEstado,
  tonoPrioridad,
} from "../../utils/formato.js"
import { estaVencida } from "../../utils/plazos.js"
import "./solicitudes.css"

function ListaSolicitudes({
  solicitudes,
  clientes,
  tecnicos,
  especialidades,
  historial,
  usuarios,
  usuario,
  onCrear,
  onAsignar,
  onCambiarEstado,
}) {
  const [busqueda, setBusqueda] = useState("")
  const [filtroEstado, setFiltroEstado] = useState("")
  const [detalleId, setDetalleId] = useState(null)
  const [modalNueva, setModalNueva] = useState(false)

  const vencidas = solicitudes.filter((solicitud) => estaVencida(solicitud)).length
  const texto = busqueda.trim().toLowerCase()

  const filtradas = solicitudes.filter((solicitud) => {
    const cliente = clientes.find((item) => item.id === solicitud.clienteId)
    const coincideTexto =
      !texto ||
      solicitud.codigo.toLowerCase().includes(texto) ||
      solicitud.equipo.toLowerCase().includes(texto) ||
      (cliente && cliente.nombre.toLowerCase().includes(texto))
    const coincideEstado = !filtroEstado || solicitud.estado === filtroEstado
    return coincideTexto && coincideEstado
  })

  const detalle = solicitudes.find((solicitud) => solicitud.id === detalleId)
  const puedeCrear = usuario.rol !== "tecnico"

  if (detalle) {
    return (
      <DetalleSolicitud
        solicitud={detalle}
        cliente={clientes.find((item) => item.id === detalle.clienteId)}
        tecnico={tecnicos.find((item) => item.id === detalle.tecnicoId)}
        historial={historial}
        usuarios={usuarios}
        tecnicos={tecnicos}
        solicitudes={solicitudes}
        usuario={usuario}
        onAsignar={onAsignar}
        onCambiarEstado={onCambiarEstado}
        onVolver={() => setDetalleId(null)}
      />
    )
  }

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Solicitudes de servicio</h2>
          <p className="ui-seccion-sub">
            {solicitudes.length} solicitudes visibles · {vencidas} vencidas
          </p>
        </div>
        {puedeCrear && (
          <Boton texto="Nueva solicitud" onClick={() => setModalNueva(true)} />
        )}
      </div>

      <div className="ui-filtros">
        <div className="ui-campo">
          <label className="ui-label" htmlFor="sol-buscar">
            Buscar
          </label>
          <input
            id="sol-buscar"
            className="ui-input"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Código, cliente o equipo"
            aria-label="Buscar solicitudes"
          />
        </div>
        <div className="ui-campo">
          <label className="ui-label" htmlFor="sol-estado">
            Estado
          </label>
          <select
            id="sol-estado"
            className="ui-input"
            value={filtroEstado}
            onChange={(evento) => setFiltroEstado(evento.target.value)}
            aria-label="Filtrar por estado"
          >
            <option value="">Todos los estados</option>
            {ESTADOS_SOLICITUD.map((estado) => (
              <option key={estado.valor} value={estado.valor}>
                {estado.etiqueta}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtradas.length === 0 ? (
        <EmptyState
          titulo="No hay solicitudes para mostrar"
          mensaje="Cambia los filtros o registra una nueva solicitud."
        />
      ) : (
        <div className="ui-tabla-wrap">
          <table className="ui-tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Cliente</th>
                <th>Categoría</th>
                <th>Prioridad</th>
                <th>Estado</th>
                <th>Técnico</th>
                <th>Fecha límite</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((solicitud) => {
                const cliente = clientes.find((item) => item.id === solicitud.clienteId)
                const tecnico = tecnicos.find((item) => item.id === solicitud.tecnicoId)
                const vencida = estaVencida(solicitud)

                return (
                  <tr key={solicitud.id}>
                    <td>
                      <span className="sol-codigo">{solicitud.codigo}</span>
                    </td>
                    <td>{cliente ? cliente.nombre : "Sin cliente"}</td>
                    <td>{solicitud.categoria}</td>
                    <td>
                      <Badge
                        texto={etiquetaPrioridad(solicitud.prioridad)}
                        tono={tonoPrioridad(solicitud.prioridad)}
                      />
                    </td>
                    <td>
                      <Badge
                        texto={etiquetaEstado(solicitud.estado)}
                        tono={tonoEstado(solicitud.estado)}
                      />
                    </td>
                    <td>{tecnico ? tecnico.nombre : "Sin asignar"}</td>
                    <td>
                      <span className={vencida ? "sol-fecha-vencida" : ""}>
                        {formatearFecha(solicitud.fechaLimite)}
                      </span>
                      {vencida && <span className="ui-tabla-nota">Vencida</span>}
                    </td>
                    <td>
                      <div className="ui-tabla-acciones">
                        <Boton
                          texto="Ver"
                          tipo="secundario"
                          pequeno
                          onClick={() => setDetalleId(solicitud.id)}
                        />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalNueva && (
        <FormularioSolicitud
          clientes={clientes}
          especialidades={especialidades}
          usuario={usuario}
          onGuardar={onCrear}
          onCerrar={() => setModalNueva(false)}
        />
      )}
    </section>
  )
}

export default ListaSolicitudes
