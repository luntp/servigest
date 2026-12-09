import { useState } from "react"
import Boton from "../ui/Boton.jsx"
import EmptyState from "../ui/EmptyState.jsx"
import Modal from "../ui/Modal.jsx"
import FormularioEspecialidad from "./FormularioEspecialidad.jsx"
import "./catalogos.css"

function ListaEspecialidades({
  especialidades,
  tecnicos,
  onCrear,
  onEditar,
  onEliminar,
}) {
  const [modalAbierto, setModalAbierto] = useState(false)
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState(null)
  const [especialidadEliminar, setEspecialidadEliminar] = useState(null)
  const [mensaje, setMensaje] = useState("")
  const [errorEliminar, setErrorEliminar] = useState("")

  const cantidadTecnicos = (id) =>
    tecnicos.filter((tecnico) => tecnico.especialidadId === id).length

  const abrirNuevo = () => {
    setEspecialidadSeleccionada(null)
    setMensaje("")
    setModalAbierto(true)
  }

  const abrirEditar = (especialidad) => {
    setEspecialidadSeleccionada(especialidad)
    setMensaje("")
    setModalAbierto(true)
  }

  const guardar = async (datos) => {
    const resultado = await (especialidadSeleccionada ? onEditar(datos) : onCrear(datos))
    if (resultado.ok) {
      setMensaje(
        especialidadSeleccionada
          ? "Especialidad actualizada correctamente."
          : "Especialidad creada correctamente."
      )
    }
    return resultado
  }

  const confirmarEliminar = async () => {
    const resultado = await onEliminar(especialidadEliminar.id)
    if (!resultado.ok) {
      setErrorEliminar(resultado.mensaje)
      return
    }
    setErrorEliminar("")
    setMensaje("Especialidad eliminada correctamente.")
    setEspecialidadEliminar(null)
  }

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Especialidades</h2>
          <p className="ui-seccion-sub">
            Catálogo de categorías de servicio que se usan al registrar y asignar solicitudes
          </p>
        </div>
        <Boton texto="Nueva especialidad" onClick={abrirNuevo} />
      </div>

      {mensaje && <p className="ui-alerta ui-alerta-exito cat-mensaje">{mensaje}</p>}

      {especialidades.length === 0 ? (
        <EmptyState
          titulo="No hay especialidades registradas"
          mensaje="Crea la primera especialidad para poder registrar solicitudes."
        />
      ) : (
        <div className="ui-tabla-wrap">
          <table className="ui-tabla">
            <thead>
              <tr>
                <th>Especialidad</th>
                <th>Descripción</th>
                <th>Técnicos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {especialidades.map((especialidad) => (
                <tr key={especialidad.id}>
                  <td>
                    <span className="cat-nombre">{especialidad.nombre}</span>
                  </td>
                  <td>
                    <span className="cat-descripcion">{especialidad.descripcion}</span>
                  </td>
                  <td>{cantidadTecnicos(especialidad.id)}</td>
                  <td>
                    <div className="ui-tabla-acciones">
                      <Boton
                        texto="Editar"
                        tipo="secundario"
                        pequeno
                        onClick={() => abrirEditar(especialidad)}
                      />
                      <Boton
                        texto="Eliminar"
                        tipo="peligro"
                        pequeno
                        onClick={() => {
                          setErrorEliminar("")
                          setEspecialidadEliminar(especialidad)
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalAbierto && (
        <FormularioEspecialidad
          especialidadSeleccionada={especialidadSeleccionada}
          onGuardar={guardar}
          onCerrar={() => setModalAbierto(false)}
        />
      )}

      {especialidadEliminar && (
        <Modal
          titulo="Eliminar especialidad"
          onCerrar={() => setEspecialidadEliminar(null)}
        >
          <p>
            ¿Seguro que deseas eliminar{" "}
            <strong>{especialidadEliminar.nombre}</strong>?
          </p>
          <p className="ui-ayuda">
            No se puede eliminar si hay técnicos asignados a esta especialidad.
          </p>
          {errorEliminar && <p className="ui-alerta ui-alerta-error">{errorEliminar}</p>}
          <div className="ui-acciones">
            <Boton
              texto="Cancelar"
              tipo="secundario"
              onClick={() => setEspecialidadEliminar(null)}
            />
            <Boton texto="Eliminar" tipo="peligro" onClick={confirmarEliminar} />
          </div>
        </Modal>
      )}
    </section>
  )
}

export default ListaEspecialidades
