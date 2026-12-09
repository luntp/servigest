import { useState } from "react"
import Modal from "../ui/Modal.jsx"
import Boton from "../ui/Boton.jsx"
import CampoTexto from "../ui/CampoTexto.jsx"
import CampoSelect from "../ui/CampoSelect.jsx"
import { DISPONIBILIDADES } from "../../utils/formato.js"

function FormularioTecnico({ tecnicoSeleccionado, especialidades, onGuardar, onCerrar }) {
  const [formulario, setFormulario] = useState(
    tecnicoSeleccionado || {
      nombre: "",
      correo: "",
      telefono: "",
      especialidadId: "",
      disponibilidad: "disponible",
      cargaMaxima: 4,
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
    if (!formulario.correo.includes("@") || !formulario.correo.includes(".")) {
      nuevosErrores.correo = "Ingresa un correo válido."
    }
    if (!/^\d{7,10}$/.test(formulario.telefono.trim())) {
      nuevosErrores.telefono = "El teléfono debe tener entre 7 y 10 dígitos."
    }
    if (!formulario.especialidadId) {
      nuevosErrores.especialidadId = "Selecciona una especialidad."
    }
    const carga = Number(formulario.cargaMaxima)
    if (!carga || carga < 1 || carga > 10) {
      nuevosErrores.cargaMaxima = "La carga máxima debe estar entre 1 y 10."
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores)
      return
    }

    const resultado = await onGuardar({
      ...formulario,
      id: tecnicoSeleccionado ? tecnicoSeleccionado.id : "",
    })

    if (!resultado.ok) {
      setErrorGeneral(resultado.mensaje)
      return
    }
    onCerrar()
  }

  return (
    <Modal
      titulo={tecnicoSeleccionado ? "Editar técnico" : "Nuevo técnico"}
      onCerrar={onCerrar}
    >
      <form className="ui-form" onSubmit={manejarEnvio}>
        <CampoTexto
          id="tec-nombre"
          label="Nombre completo"
          name="nombre"
          value={formulario.nombre}
          onChange={manejarCambio}
          placeholder="Ej.: Anibal Chica"
          error={errores.nombre}
        />

        <div className="ui-form-fila">
          <CampoTexto
            id="tec-correo"
            label="Correo"
            name="correo"
            type="email"
            value={formulario.correo}
            onChange={manejarCambio}
            placeholder="tecnico@servigest.ec"
            error={errores.correo}
          />
          <CampoTexto
            id="tec-telefono"
            label="Teléfono"
            name="telefono"
            value={formulario.telefono}
            onChange={manejarCambio}
            placeholder="10 dígitos"
            error={errores.telefono}
          />
        </div>

        <div className="ui-form-fila">
          <CampoSelect
            id="tec-especialidad"
            label="Especialidad"
            name="especialidadId"
            value={formulario.especialidadId}
            onChange={manejarCambio}
            placeholder="Selecciona una especialidad"
            opciones={especialidades.map((especialidad) => ({
              valor: especialidad.id,
              etiqueta: especialidad.nombre,
            }))}
            error={errores.especialidadId}
          />
          <CampoSelect
            id="tec-disponibilidad"
            label="Disponibilidad"
            name="disponibilidad"
            value={formulario.disponibilidad}
            onChange={manejarCambio}
            opciones={DISPONIBILIDADES}
          />
        </div>

        <CampoTexto
          id="tec-carga"
          label="Carga máxima de solicitudes activas"
          name="cargaMaxima"
          type="number"
          min={1}
          max={10}
          value={formulario.cargaMaxima}
          onChange={manejarCambio}
          error={errores.cargaMaxima}
        />

        <label className="ui-check" htmlFor="tec-activo">
          <input
            id="tec-activo"
            name="activo"
            type="checkbox"
            checked={formulario.activo}
            onChange={manejarCambio}
          />
          Técnico activo
        </label>

        {errorGeneral && <p className="ui-alerta ui-alerta-error">{errorGeneral}</p>}

        <div className="ui-acciones">
          <Boton texto="Cancelar" tipo="secundario" onClick={onCerrar} />
          <Boton texto="Guardar técnico" type="submit" />
        </div>
      </form>
    </Modal>
  )
}

export default FormularioTecnico
