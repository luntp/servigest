function EmptyState({ titulo, mensaje }) {
  return (
    <div className="ui-vacio">
      <strong>{titulo}</strong>
      {mensaje && <p>{mensaje}</p>}
    </div>
  )
}

export default EmptyState
