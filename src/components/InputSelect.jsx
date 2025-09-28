import React from "react";

export function InputSelect(props) {
  const {
    name,
    label,
    prompt,
    items = [],
    enum: enumMap,
    multiple = false,
    required = false,
    value,
    handleChange,
    disabled,
    idKey,
    labelKey,
    ...rest
  } = props;

  const isEnumSelect = !!enumMap;

  const getId = (it) => {
    if (idKey && it && typeof it === "object") return it[idKey];
    return it?.personId ?? it?._id ?? it?.id ?? it?.value ?? "";
  };

  const getLabel = (it) => {
    if (labelKey && it && typeof it === "object") return it[labelKey];
    return it?.name ?? it?.fullName ?? it?.label ?? String(getId(it));
  };

  const normalizedValue = multiple
    ? (Array.isArray(value) ? value.map(String) : [])
    : (value ?? "").toString();

  return (
    <div className="form-group">
      {label && <label>{label}:</label>}

      <select
        required={required}
        className="browser-default form-select"
        multiple={multiple}
        name={name}
        value={normalizedValue}
        onChange={handleChange}
        disabled={disabled}
        {...rest}
      >
        <option value="" disabled={required}>
          {prompt || (required ? "Vyberte..." : "(nevybráno)")}
        </option>

        {isEnumSelect
          ? items.map((key, index) => (
              <option key={key ?? index} value={String(key)}>
                {enumMap[key]}
              </option>
            ))
          : items.map((item, index) => {
              const val = getId(item);
              const text = getLabel(item);
              return (
                <option key={(val ?? index).toString()} value={String(val ?? "")}>
                  {text}
                </option>
              );
            })}
      </select>
    </div>
  );
}

export default InputSelect;
