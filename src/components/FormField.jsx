// This component is a reusable form field.
// Depending on what you pass in, it shows an input, a dropdown, or a textarea.

export default function FormField(props) {
  // Read each setting passed by the parent component and provide useful defaults.
  const fieldLabel = props.label
  const fieldName = props.name
  const inputType = props.type || 'text'
  const fieldValue = props.value
  const handleValueChange = props.onChange
  const validationError = props.error
  const fieldElement = props.as || 'input'
  const dropdownOptions = props.options || []
  const placeholderText = props.placeholder || ''
  const textareaRows = props.rows || 3

  // Choose the correct HTML form element from the "as" prop.
  function renderFormElement() {
    // Render a dropdown when the parent passes as="select".
    if (fieldElement === 'select') {
      return (
        <select id={fieldName} name={fieldName} value={fieldValue} onChange={handleValueChange}>
          <option value="">Select {fieldLabel}</option>
          {dropdownOptions.map(function(option) {
            return (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            )
          })}
        </select>
      )
    }

    // Render a multi-line text box when the parent passes as="textarea".
    if (fieldElement === 'textarea') {
      return (
        <textarea
          id={fieldName}
          name={fieldName}
          value={fieldValue}
          onChange={handleValueChange}
          placeholder={placeholderText}
          rows={textareaRows}
        />
      )
    }

    // Render a regular input for every other field type.
    return (
      <input
        id={fieldName}
        name={fieldName}
        type={inputType}
        value={fieldValue}
        onChange={handleValueChange}
        placeholder={placeholderText}
      />
    )
  }

  // Combine the label, selected form element, and optional validation message.
  return (
    <div>
      <label htmlFor={fieldName}>{fieldLabel}</label>
      {renderFormElement()}
      {validationError && <span className="field-error">{validationError}</span>}
    </div>
  )
}