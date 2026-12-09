import { useState } from "react"
import Modal from "../ui/Modal.jsx"
import Boton from "../ui/Boton.jsx"
import CampoTexto from "../ui/CampoTexto.jsx"
import CampoSelect from "../ui/CampoSelect.jsx"
import { PRIORIDADES } from "../../utils/formato.js"

function FormularioSolicitud({ clientes, especialidades, usuario, onGuardar, onCerrar }) {
  const [formulario, setFormulario] = useState({
    clienteId: usuario.rol === "cliente" ? usuario.clienteId : "",
    especialidadId: "",
    prioridad: "media",
    descripcion: "",
    sede: "",
    equipo: "",
  })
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

    if (!formulario.clienteId) nuevosErrores.clienteId = "Selecciona un cliente."
    if (!formulario.especialidadId) {
      nuevosErrores.especialidadId = "Selecciona una categoría de servicio."
    }
    if (formulario.descripcion.trim().length < 15) {
      nuevosErrores.descripcion = "Describe el problema con al menos 15 caracteres."
    }
    if (!formulario.sede.trim()) nuevosErrores.sede = "La sede es obligatoria."
    if (!formulario.equipo.trim()) {
      nuevosErrores.equipo = "Indica el equipo o recurso afectado."
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores)
      return
    }

    const resultado = await onGuardar(formulario)
    if (!resultado.ok) {
      setErrorGeneral(resultado.mensaje)
      return
    }
    onCerrar()
  }

  return (
    <Modal titulo="Registrar nueva solicitud" onCerrar={onCerrar}>
      <form className="ui-form" onSubmit={manejarEnvio}>
        <CampoSelect
          id="sol-cliente"
          label="Cliente"
          name="clienteId"
          value={formulario.clienteId}
          onChange={manejarCambio}
          placeholder="Selecciona un cliente"
          opciones={clientes.map((cliente) => ({
            valor: cliente.id,
            etiqueta: cliente.nombre,
          }))}
          error={errores.clienteId}
          disabled={usuario.rol === "cliente"}
        />

        <div className="ui-form-fila">
          <CampoSelect
            id="sol-especialidad"
            label="Categoría de servicio"
            name="especialidadId"
            value={formulario.especialidadId}
            onChange={manejarCambio}
            placeholder="Selecciona una categoría"
            opciones={especialidades.map((especialidad) => ({
              valor: especialidad.id,
              etiqueta: especialidad.nombre,
            }))}
            error={errores.especialidadId}
          />
          <CampoSelect
            id="sol-prioridad"
            label="Prioridad"
            name="prioridad"
            value={formulario.prioridad}
            onChange={manejarCambio}
            opciones={PRIORIDADES}
          />
        </div>

        <CampoTexto
          id="sol-descripcion"
          label="Descripción del problema"
          name="descripcion"
          value={formulario.descripcion}
          onChange={manejarCambio}
          placeholder="Detalla qué está pasando y desde cuándo"
          multiline
          error={errores.descripcion}
        />

        <div className="ui-form-fila">
          <CampoTexto
            id="sol-sede"
            label="Sede"
            name="sede"
            value={formulario.sede}
            onChange={manejarCambio}
            placeholder="Ej.: Guayaquil - Norte"
            error={errores.sede}
          />
          <CampoTexto
            id="sol-equipo"
            label="Equipo o recurso afectado"
            name="equipo"
            value={formulario.equipo}
            onChange={manejarCambio}
            placeholder="Ej.: Split 24.000 BTU"
            error={errores.equipo}
          />
        </div>

        {errorGeneral && <p className="ui-alerta ui-alerta-error">{errorGeneral}</p>}

        <p className="ui-ayuda">
          El plazo se calcula automáticamente según la prioridad: crítica 4 h, alta 8 h,
          media 24 h y baja 72 h.
        </p>

        <div className="ui-acciones">
          <Boton texto="Cancelar" tipo="secundario" onClick={onCerrar} />
          <Boton texto="Registrar solicitud" type="submit" />
        </div>
      </form>
    </Modal>
  )
}

export default FormularioSolicitud
