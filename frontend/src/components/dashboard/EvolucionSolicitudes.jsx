function EvolucionSolicitudes({ datos }) {
  if (!datos || datos.length === 0) {
    return (
      <p className="ui-ayuda">
        No hay solicitudes registradas en el rango de fechas seleccionado.
      </p>
    )
  }

  const maximo = datos.reduce((mayor, fila) => (fila.total > mayor ? fila.total : mayor), 1)

  return (
    <div className="dash-evolucion">
      {datos.map((fila) => {
        const partes = fila.fecha.split("-")
        const alto = Math.max(4, Math.round((fila.total * 100) / maximo))

        return (
          <div className="dash-evolucion-item" key={fila.fecha}>
            <span className="dash-evolucion-total">{fila.total}</span>
            <div className="dash-evolucion-pista">
              <div
                className="dash-evolucion-barra"
                style={{ height: alto + "%" }}
                title={fila.fecha + ": " + fila.total + " solicitudes"}
              />
            </div>
            <span className="dash-evolucion-fecha">{partes[2]}/{partes[1]}</span>
          </div>
        )
      })}
    </div>
  )
}

export default EvolucionSolicitudes
