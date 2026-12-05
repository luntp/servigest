function Modal({ titulo, children, onCerrar, grande = false }) {
  const manejarFondo = (evento) => {
    if (evento.target === evento.currentTarget) onCerrar()
  }

  return (
    <div className="ui-modal-fondo" onClick={manejarFondo}>
      <div
        className={grande ? "ui-modal ui-modal-grande" : "ui-modal"}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
        <div className="ui-modal-cabecera">
          <h2 className="ui-modal-titulo">{titulo}</h2>
          <button type="button" className="ui-modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        </div>
        <div className="ui-modal-cuerpo">{children}</div>
      </div>
    </div>
  )
}

export default Modal
