// Grupo de opções em "pílulas" (rádio), como o seletor de sexo e de título nas telas de referência.
// options: [{ value, label, icon? }]
export default function Segmented({ name, options, value, onChange, label }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map(({ value: optionValue, label: optionLabel, icon: OptionIcon }) => {
        const selected = value === optionValue
        return (
          <label
            key={optionValue}
            className={`segmented__option${selected ? ' segmented__option--selected' : ''}`}
          >
            <input
              type="radio"
              name={name}
              value={optionValue}
              checked={selected}
              onChange={() => onChange(optionValue)}
            />
            <span className="segmented__dot" aria-hidden="true" />
            {OptionIcon && <OptionIcon size={18} />}
            {optionLabel}
          </label>
        )
      })}
    </div>
  )
}
