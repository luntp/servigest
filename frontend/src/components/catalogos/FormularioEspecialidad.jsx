import { useState } from "react"
import Modal from "../ui/Modal.jsx"
import Boton from "../ui/Boton.jsx"
import CampoTexto from "../ui/CampoTexto.jsx"

function FormularioEspecialidad({ especialidadSeleccionada, onGuardar, onCerrar }) {
  const [formulario, setFormulario] = useState(
    especialidadSeleccionada || { nombre: "", descripcion: "" }
  )
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState("")

  const manejarCambio = (evento) => {
    const { name, value } = evento.target
    setFormulario((prev) => ({ ...prev, [name]: value }))
    setErrores((prev) => ({ ...prev, [name]: "" }))
    setErrorGeneral("")
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    const nuevosErrores = {}

    if (formulario.nombre.trim().length < 3) {
      nuevosErrores.nombre = "El nombre debe tener al menos 3 caracteres."
    }
    if (formulario.descripcion.trim().length < 5) {
      nuevosErrores.descripcion = "Agrega una descripción breve."
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores)
      return
    }

    const resultado = await onGuardar({
      ...formulario,
      id: especialidadSeleccionada ? especialidadSeleccionada.id : "",
    })

    if (!resultado.ok) {
      setErrorGeneral(resultado.mensaje)
      return
    }
    onCerrar()
  }

  return (
    <Modal
      titulo={especialidadSeleccionada ? "Editar especialidad" : "Nueva especialidad"}
      onCerrar={onCerrar}
    >
      <form className="ui-form" onSubmit={manejarEnvio}>
        <CampoTexto
          id="cat-nombre"
          label="Nombre"
          name="nombre"
          value={formulario.nombre}
          onChange={manejarCambio}
          placeholder="Ej.: Refrigeración"
          error={errores.nombre}
        />

        <CampoTexto
          id="cat-descripcion"
          label="Descripción"
          name="descripcion"
          value={formulario.descripcion}
          onChange={manejarCambio}
          placeholder="Qué tipo de servicios cubre esta especialidad"
          multiline
          error={errores.descripcion}
        />

        {errorGeneral && <p className="ui-alerta ui-alerta-error">{errorGeneral}</p>}

        <div className="ui-acciones">
          <Boton texto="Cancelar" tipo="secundario" onClick={onCerrar} />
          <Boton texto="Guardar especialidad" type="submit" />
        </div>
      </form>
    </Modal>
  )
}

export default FormularioEspecialidad
