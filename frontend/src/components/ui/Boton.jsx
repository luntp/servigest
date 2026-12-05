function Boton({
  texto,
  tipo = "primario",
  onClick,
  type = "button",
  disabled = false,
  pequeno = false,
}) {
  let clase = "ui-boton ui-boton-" + tipo
  if (pequeno) clase = clase + " ui-boton-pequeno"

  return (
    <button type={type} className={clase} onClick={onClick} disabled={disabled}>
      {texto}
    </button>
  )
}

export default Boton
