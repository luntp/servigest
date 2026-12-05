function CampoTexto({
  id,
  label,
  name,
  value,
  onChange,
  type = "text",
  error,
  placeholder,
  multiline = false,
  disabled = false,
  min,
  max,
}) {
  const clase = error ? "ui-input ui-input-error" : "ui-input"

  return (
    <div className="ui-campo">
      <label className="ui-label" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={name}
          className={clase}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={3}
          aria-label={label}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          className={clase}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          aria-label={label}
        />
      )}
      {error && <p className="ui-error">{error}</p>}
    </div>
  )
}

export default CampoTexto
