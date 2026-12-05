function CampoSelect({
  id,
  label,
  name,
  value,
  onChange,
  opciones,
  error,
  placeholder,
  disabled = false,
}) {
  const clase = error ? "ui-input ui-input-error" : "ui-input"

  return (
    <div className="ui-campo">
      <label className="ui-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        name={name}
        className={clase}
        value={value === null || value === undefined ? "" : value}
        onChange={onChange}
        disabled={disabled}
        aria-label={label}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
      {error && <p className="ui-error">{error}</p>}
    </div>
  )
}

export default CampoSelect
