function Badge({ texto, tono = "neutral" }) {
  return <span className={"ui-badge ui-badge-" + tono}>{texto}</span>
}

export default Badge
