function BarraIndicador({ etiqueta, total, porcentaje, tono = "info" }) {
  return (
    <div className="dash-barra-fila">
      <div className="dash-barra-info">
        <span>{etiqueta}</span>
        <strong>{total}</strong>
      </div>
      <div className="dash-barra">
        <div
          className={"dash-barra-relleno dash-tono-" + tono}
          style={{ width: porcentaje + "%" }}
        />
      </div>
    </div>
  )
}

export default BarraIndicador
