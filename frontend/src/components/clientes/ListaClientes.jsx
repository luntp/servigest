import { useState } from "react"
import Badge from "../ui/Badge.jsx"
import Boton from "../ui/Boton.jsx"
import EmptyState from "../ui/EmptyState.jsx"
import Modal from "../ui/Modal.jsx"
import FormularioCliente from "./FormularioCliente.jsx"
import "./clientes.css"

function ListaClientes({ clientes, solicitudes, onCrear, onEditar, onEliminar }) {
  const [busqueda, setBusqueda] = useState("")
  const [modalAbierto, setModalAbierto] = useState(false)
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null)
  const [clienteEliminar, setClienteEliminar] = useState(null)
  const [mensaje, setMensaje] = useState("")
  const [errorEliminar, setErrorEliminar] = useState("")

  const texto = busqueda.trim().toLowerCase()
  const filtrados = clientes.filter(
    (cliente) =>
      !texto ||
      cliente.nombre.toLowerCase().includes(texto) ||
      cliente.ruc.includes(texto)
  )

  const abrirNuevo = () => {
    setClienteSeleccionado(null)
    setMensaje("")
    setModalAbierto(true)
  }

  const abrirEditar = (cliente) => {
    setClienteSeleccionado(cliente)
    setMensaje("")
    setModalAbierto(true)
  }

  const guardar = async (datos) => {
    const resultado = await (clienteSeleccionado ? onEditar(datos) : onCrear(datos))
    if (resultado.ok) {
      setMensaje(clienteSeleccionado ? "Cliente actualizado correctamente." : "Cliente creado correctamente.")
    }
    return resultado
  }

  const confirmarEliminar = async () => {
    const resultado = await onEliminar(clienteEliminar.id)
    if (!resultado.ok) {
      setErrorEliminar(resultado.mensaje)
      return
    }
    setErrorEliminar("")
    setMensaje("Cliente eliminado correctamente.")
    setClienteEliminar(null)
  }

  const cantidadSolicitudes = (id) =>
    solicitudes.filter((solicitud) => solicitud.clienteId === id).length

  return (
    <section>
      <div className="ui-seccion">
        <div>
          <h2 className="ui-seccion-titulo">Clientes</h2>
          <p className="ui-seccion-sub">
            {clientes.length} clientes registrados en la plataforma
          </p>
        </div>
        <Boton texto="Nuevo cliente" onClick={abrirNuevo} />
      </div>

      {mensaje && <p className="ui-alerta ui-alerta-exito cli-mensaje">{mensaje}</p>}

      <div className="ui-filtros">
        <div className="ui-campo">
          <label className="ui-label" htmlFor="cli-buscar">
            Buscar
          </label>
          <input
            id="cli-buscar"
            className="ui-input"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Nombre o RUC"
            aria-label="Buscar clientes"
          />
        </div>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          titulo="No hay clientes para mostrar"
          mensaje="Cambia la búsqueda o registra un nuevo cliente."
        />
      ) : (
        <div className="ui-tabla-wrap">
          <table className="ui-tabla">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>RUC</th>
                <th>Contacto</th>
                <th>Sede</th>
                <th>Solicitudes</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((cliente) => (
                <tr key={cliente.id}>
                  <td>
                    <span className="cli-nombre">{cliente.nombre}</span>
                  </td>
                  <td>
                    <span className="cli-ruc">{cliente.ruc}</span>
                  </td>
                  <td>
                    <span className="cli-contacto">{cliente.correo}</span>
                    <span className="ui-tabla-nota">{cliente.telefono}</span>
                  </td>
                  <td>{cliente.sede}</td>
                  <td>{cantidadSolicitudes(cliente.id)}</td>
                  <td>
                    <Badge
                      texto={cliente.activo ? "Activo" : "Inactivo"}
                      tono={cliente.activo ? "success" : "neutral"}
                    />
                  </td>
                  <td>
                    <div className="ui-tabla-acciones">
                      <Boton
                        texto="Editar"
                        tipo="secundario"
                        pequeno
                        onClick={() => abrirEditar(cliente)}
                      />
                      <Boton
                        texto="Eliminar"
                        tipo="peligro"
                        pequeno
                        onClick={() => {
                          setErrorEliminar("")
                          setClienteEliminar(cliente)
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
        <FormularioCliente
          clienteSeleccionado={clienteSeleccionado}
          onGuardar={guardar}
          onCerrar={() => setModalAbierto(false)}
        />
      )}

      {clienteEliminar && (
        <Modal titulo="Eliminar cliente" onCerrar={() => setClienteEliminar(null)}>
          <p>
            ¿Seguro que deseas eliminar a <strong>{clienteEliminar.nombre}</strong>?
          </p>
          <p className="ui-ayuda">
            Si el cliente tiene solicitudes o un usuario asociado, el sistema no permitirá
            eliminarlo.
          </p>
          {errorEliminar && <p className="ui-alerta ui-alerta-error">{errorEliminar}</p>}
          <div className="ui-acciones">
            <Boton
              texto="Cancelar"
              tipo="secundario"
              onClick={() => setClienteEliminar(null)}
            />
            <Boton texto="Eliminar" tipo="peligro" onClick={confirmarEliminar} />
          </div>
        </Modal>
      )}
    </section>
  )
}

export default ListaClientes
