import React from "react";

export function InputField(props) {
  const INPUTS = ["text", "number", "date", "textarea", "email", "password"];

  const type = (props.type || "text").toLowerCase();
  if (!INPUTS.includes(type)) return null;

  const isTextarea = type === "textarea";
  const required = !!props.required;

  // zpětná kompatibilita: původní `min` se u text/textarea chovalo jako minLength
  const minProp = props.min ?? undefined;
  const maxProp = props.max ?? undefined;

  const min = ["number", "date"].includes(type) ? minProp : undefined;
  const max = ["number", "date"].includes(type) ? maxProp : undefined;

  const minLength =
    (["text", "textarea"].includes(type) ? (props.minLength ?? minProp) : undefined);
  const maxLength =
    (["text", "textarea"].includes(type) ? (props.maxLength ?? undefined) : undefined);

  const step = type === "number" ? (props.step ?? undefined) : undefined;

  const value = props.value ?? "";

  return (
    <div className="form-group">
      {props.label && <label>{props.label}:</label>}

      {isTextarea ? (
        <textarea
          required={required}
          className="form-control"
          placeholder={props.prompt}
          rows={props.rows ?? 3}
          minLength={minLength}
          maxLength={maxLength}
          name={props.name}
          value={value}
          onChange={props.handleChange}
          onBlur={props.onBlur}
          disabled={props.disabled}
          readOnly={props.readOnly}
          autoComplete={props.autoComplete}
        />
      ) : (
        <input
          required={required}
          type={type}
          className="form-control"
          placeholder={props.prompt}
          name={props.name}
          value={value}
          onChange={props.handleChange}
          onBlur={props.onBlur}
          min={min}
          max={max}
          step={step}
          minLength={minLength}
          maxLength={maxLength}
          inputMode={props.inputMode}
          disabled={props.disabled}
          readOnly={props.readOnly}
          autoComplete={props.autoComplete}
          pattern={props.pattern}
        />
      )}
    </div>
  );
}

export default InputField;
