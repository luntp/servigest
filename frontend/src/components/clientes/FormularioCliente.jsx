import { useState } from "react"
import Modal from "../ui/Modal.jsx"
import Boton from "../ui/Boton.jsx"
import CampoTexto from "../ui/CampoTexto.jsx"

function FormularioCliente({ clienteSeleccionado, onGuardar, onCerrar }) {
  const [formulario, setFormulario] = useState(
    clienteSeleccionado || {
      nombre: "",
      ruc: "",
      correo: "",
      telefono: "",
      sede: "",
      activo: true,
    }
  )
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState("")

  const manejarCambio = (evento) => {
    const { name, value, type, checked } = evento.target
    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
    setErrores((prev) => ({ ...prev, [name]: "" }))
    setErrorGeneral("")
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    const nuevosErrores = {}

    if (formulario.nombre.trim().length < 3) {
      nuevosErrores.nombre = "El nombre debe tener al menos 3 caracteres."
    }
    if (!/^\d{13}$/.test(formulario.ruc.trim())) {
      nuevosErrores.ruc = "El RUC debe tener exactamente 13 dígitos."
    }
    if (!formulario.correo.includes("@") || !formulario.correo.includes(".")) {
      nuevosErrores.correo = "Ingresa un correo válido."
    }
    if (!/^\d{7,10}$/.test(formulario.telefono.trim())) {
      nuevosErrores.telefono = "El teléfono debe tener entre 7 y 10 dígitos."
    }
    if (!formulario.sede.trim()) {
      nuevosErrores.sede = "La sede es obligatoria."
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores)
      return
    }

    const resultado = await onGuardar({
      ...formulario,
      id: clienteSeleccionado ? clienteSeleccionado.id : "",
    })

    if (!resultado.ok) {
      setErrorGeneral(resultado.mensaje)
      return
    }
    onCerrar()
  }

  return (
    <Modal
      titulo={clienteSeleccionado ? "Editar cliente" : "Nuevo cliente"}
      onCerrar={onCerrar}
    >
      <form className="ui-form" onSubmit={manejarEnvio}>
        <CampoTexto
          id="cli-nombre"
          label="Nombre o razón social"
          name="nombre"
          value={formulario.nombre}
          onChange={manejarCambio}
          placeholder="Ej.: Corporación Andina S.A."
          error={errores.nombre}
        />

        <div className="ui-form-fila">
          <CampoTexto
            id="cli-ruc"
            label="RUC"
            name="ruc"
            value={formulario.ruc}
            onChange={manejarCambio}
            placeholder="13 dígitos"
            error={errores.ruc}
          />
          <CampoTexto
            id="cli-telefono"
            label="Teléfono"
            name="telefono"
            value={formulario.telefono}
            onChange={manejarCambio}
            placeholder="Ej.: 042345678"
            error={errores.telefono}
          />
        </div>

        <CampoTexto
          id="cli-correo"
          label="Correo de contacto"
          name="correo"
          type="email"
          value={formulario.correo}
          onChange={manejarCambio}
          placeholder="contacto@empresa.ec"
          error={errores.correo}
        />

        <CampoTexto
          id="cli-sede"
          label="Sede"
          name="sede"
          value={formulario.sede}
          onChange={manejarCambio}
          placeholder="Ej.: Guayaquil - Norte"
          error={errores.sede}
        />

        <label className="ui-check" htmlFor="cli-activo">
          <input
            id="cli-activo"
            name="activo"
            type="checkbox"
            checked={formulario.activo}
            onChange={manejarCambio}
          />
          Cliente activo
        </label>

        {errorGeneral && <p className="ui-alerta ui-alerta-error">{errorGeneral}</p>}

        <div className="ui-acciones">
          <Boton texto="Cancelar" tipo="secundario" onClick={onCerrar} />
          <Boton texto="Guardar cliente" type="submit" />
        </div>
      </form>
    </Modal>
  )
}

export default FormularioCliente
