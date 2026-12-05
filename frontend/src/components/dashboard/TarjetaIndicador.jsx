function TarjetaIndicador({ titulo, valor, detalle, tono = "info" }) {
  return (
    <article className={"dash-kpi dash-kpi-" + tono}>
      <span className="dash-kpi-titulo">{titulo}</span>
      <strong className="dash-kpi-valor">{valor}</strong>
      {detalle && <span className="dash-kpi-detalle">{detalle}</span>}
    </article>
  )
}

export default TarjetaIndicador
