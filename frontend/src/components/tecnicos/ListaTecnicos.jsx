import { useState } from "react"
import Badge from "../ui/Badge.jsx"
import Boton from "../ui/Boton.jsx"
import EmptyState from "../ui/EmptyState.jsx"
import Modal from "../ui/Modal.jsx"
import FormularioTecnico from "./FormularioTecnico.jsx"
import { etiquetaDisponibilidad } from "../../utils/formato.js"
import { ESTADOS_ACTIVOS } from "../../utils/plazos.js"
import "./tecnicos.css"

const TONOS_DISPONIBILIDAD = {
  disponible: "success",
  ocupado: "warning",
  inactivo: "neutral",
}

function ListaTecnicos({
  tecnicos,
  especialidades,
  solicitudes,
  onCrear,
  onEditar,
  onEliminar,
}) {
  const [busqueda, setBusqueda] = useState("")
  const [modalAbierto, setModalAbierto] = useState(false)
  const [tecnicoSeleccionado, setTecnicoSeleccionado] = useState(null)
  const [tecnicoEliminar, setTecnicoEliminar] = useState(null)
  const [mensaje, setMensaje] = useState("")
  const [errorEliminar, setErrorEliminar] = useState("")

  const texto = busqueda.trim().toLowerCase()
  const filtrados = tecnicos.filter((tecnico) => {
    const especialidad = especialidades.find((item) => item.id === tecnico.especialidadId)
    return (
      !texto ||
      tecnico.nombre.toLowerCase().includes(texto) ||
      tecnico.correo.toLowerCase().includes(texto) ||
      (especialidad && especialidad.nombre.toLowerCase().includes(texto))
    )
  })

  const nombreEspecialidad = (id) => {
    const especialidad = especialidades.find((item) => item.id === id)
    return especialidad ? especialidad.nombre : "Sin especialidad"
  }

  const cargaActual = (id) =>
    solicitudes.filter(
      (solicitud) =>
        solicitud.tecnicoId === id && ESTADOS_ACTIVOS.includes(solicitud.estado)
    ).length

  const abrirNuevo = () => {
    setTecnicoSeleccionado(null)
    setMensaje("")
    setModalAbierto(true)
  }

  const abrirEditar = (tecnico) => {
    setTecnicoSeleccionado(tecnico)
    setMensaje("")
    setModalAbierto(true)
  }

  const guardar = async (datos) => {
    const resultado = await (tecnicoSeleccionado ? onEditar(datos) : onCrear(datos))
    if (resultado.ok) {
      setMensaje(
        tecnicoSeleccionado
          ? "Técnico actualizado correctamente."
          : "Técnico creado correctamente."
      )
    }
    return resultado
  }

  const confirmarEliminar = async () => {
    const resultado = await onEliminar(tecnicoEliminar.id)
    if (!resultado.ok) {
      setErrorEliminar(resultado.mensaje)
      return
    }
    setErrorEliminar("")
    setMensaje("Técnico eliminado correctamente.")
    setTecnicoEliminar(null)
  }

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Técnicos</h2>
          <p className="ui-seccion-sub">
            {tecnicos.length} técnicos registrados · la carga se calcula con las solicitudes activas
          </p>
        </div>
        <Boton texto="Nuevo técnico" onClick={abrirNuevo} />
      </div>

      {mensaje && <p className="ui-alerta ui-alerta-exito tec-mensaje">{mensaje}</p>}

      <div className="ui-filtros">
        <div className="ui-campo">
          <label className="ui-label" htmlFor="tec-buscar">
            Buscar
          </label>
          <input
            id="tec-buscar"
            className="ui-input"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Nombre, correo o especialidad"
            aria-label="Buscar técnicos"
          />
        </div>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          titulo="No hay técnicos para mostrar"
          mensaje="Cambia la búsqueda o registra un nuevo técnico."
        />
      ) : (
        <div className="ui-tabla-wrap">
          <table className="ui-tabla">
            <thead>
              <tr>
                <th>Técnico</th>
                <th>Especialidad</th>
                <th>Contacto</th>
                <th>Disponibilidad</th>
                <th>Carga</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((tecnico) => {
                const carga = cargaActual(tecnico.id)
                const completa = carga >= tecnico.cargaMaxima
                return (
                  <tr key={tecnico.id}>
                    <td>
                      <span className="tec-nombre">{tecnico.nombre}</span>
                      {!tecnico.activo && (
                        <span className="ui-tabla-nota">Inactivo en el sistema</span>
                      )}
                    </td>
                    <td>{nombreEspecialidad(tecnico.especialidadId)}</td>
                    <td>
                      <span className="cli-contacto">{tecnico.correo}</span>
                      <span className="ui-tabla-nota">{tecnico.telefono}</span>
                    </td>
                    <td>
                      <Badge
                        texto={etiquetaDisponibilidad(tecnico.disponibilidad)}
                        tono={TONOS_DISPONIBILIDAD[tecnico.disponibilidad] || "neutral"}
                      />
                    </td>
                    <td>
                      <span className={completa ? "tec-carga tec-carga-completa" : "tec-carga"}>
                        {carga} / {tecnico.cargaMaxima}
                      </span>
                      {completa && <span className="ui-tabla-nota">Carga completa</span>}
                    </td>
                    <td>
                      <div className="ui-tabla-acciones">
                        <Boton
                          texto="Editar"
                          tipo="secundario"
                          pequeno
                          onClick={() => abrirEditar(tecnico)}
                        />
                        <Boton
                          texto="Eliminar"
                          tipo="peligro"
                          pequeno
                          onClick={() => {
                            setErrorEliminar("")
                            setTecnicoEliminar(tecnico)
                          }}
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

      {modalAbierto && (
        <FormularioTecnico
          tecnicoSeleccionado={tecnicoSeleccionado}
          especialidades={especialidades}
          onGuardar={guardar}
          onCerrar={() => setModalAbierto(false)}
        />
      )}

      {tecnicoEliminar && (
        <Modal titulo="Eliminar técnico" onCerrar={() => setTecnicoEliminar(null)}>
          <p>
            ¿Seguro que deseas eliminar a <strong>{tecnicoEliminar.nombre}</strong>?
          </p>
          <p className="ui-ayuda">
            No se puede eliminar si tiene solicitudes activas o un usuario asociado.
          </p>
          {errorEliminar && <p className="ui-alerta ui-alerta-error">{errorEliminar}</p>}
          <div className="ui-acciones">
            <Boton
              texto="Cancelar"
              tipo="secundario"
              onClick={() => setTecnicoEliminar(null)}
            />
            <Boton texto="Eliminar" tipo="peligro" onClick={confirmarEliminar} />
          </div>
        </Modal>
      )}
    </section>
  )
}

export default ListaTecnicos
