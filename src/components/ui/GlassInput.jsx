import { AstroDatePicker } from "./AstroDatePicker";

const GlassInput = ({
  label,
  helperText,
  errorText,
  dark = false,
  leadingIcon,
  containerClassName = "",
  className = "",
  type,
  value,
  onChange,
  min,
  max,
  required,
  placeholder,
  name,
  ...rest
}) => {
  if (type === "date") {
    return (
      <AstroDatePicker
        label={label}
        value={typeof value === "string" ? value : ""}
        onChange={(iso) => onChange?.({ target: { value: iso, name: name || "" } })}
        minDate={typeof min === "string" ? min : undefined}
        maxDate={typeof max === "string" ? max : undefined}
        required={required}
        helperText={helperText}
        errorText={errorText}
        dark={dark}
        placeholder={placeholder || "Select date"}
        containerClassName={containerClassName}
        className={className}
      />
    );
  }
  return <label className={`flex flex-col gap-1 min-w-0 ${containerClassName}`}>
      {label && <span
    className={`font-label text-[11.5px] font-medium ${dark ? "text-dark-on-surface-variant" : "text-[#221C18]"}`}
  >
          {label}
        </span>}
      <div className="relative min-w-0">
        {leadingIcon && <span
    className={`material-symbols-outlined text-[17px] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${dark ? "text-dark-on-surface-variant" : "text-[#7A7168]"}`}
    aria-hidden="true"
  >
            {leadingIcon}
          </span>}
        <input
    type={type}
    name={name}
    value={value}
    onChange={onChange}
    min={min}
    max={max}
    required={required}
    placeholder={placeholder}
    className={`${dark ? "glass-input-dark" : "glass-input"} ${leadingIcon ? "pl-9 pr-3" : "px-3"} py-2 font-body text-[13px] ${errorText ? "border-error focus:border-error" : ""} ${className}`}
    {...rest}
  />
      </div>
      {errorText && <span className="font-body text-[11.5px] text-error">{errorText}</span>}
      {!errorText && helperText && <span
    className={`font-body text-[11.5px] ${dark ? "text-dark-on-surface-variant" : "text-[#625B54]"}`}
  >
          {helperText}
        </span>}
    </label>;
};
const GlassSelect = ({
  label,
  helperText,
  errorText,
  dark = false,
  containerClassName = "",
  className = "",
  children,
  ...rest
}) => {
  return <label className={`flex flex-col gap-1 min-w-0 ${containerClassName}`}>
      {label && <span
    className={`font-label text-[11.5px] font-medium ${dark ? "text-dark-on-surface-variant" : "text-[#221C18]"}`}
  >
          {label}
        </span>}
      <select
    className={`${dark ? "glass-input-dark" : "glass-input"} px-3 py-2 font-body text-[13px] ${errorText ? "border-error" : ""} ${className}`}
    {...rest}
  >
        {children}
      </select>
      {errorText && <span className="font-body text-[11.5px] text-error">{errorText}</span>}
      {!errorText && helperText && <span
    className={`font-body text-[11.5px] ${dark ? "text-dark-on-surface-variant" : "text-[#625B54]"}`}
  >
          {helperText}
        </span>}
    </label>;
};
const GlassTextarea = ({
  label,
  helperText,
  errorText,
  dark = false,
  containerClassName = "",
  className = "",
  ...rest
}) => {
  return <label className={`flex flex-col gap-1 min-w-0 ${containerClassName}`}>
      {label && <span
    className={`font-label text-[11.5px] font-medium ${dark ? "text-dark-on-surface-variant" : "text-[#221C18]"}`}
  >
          {label}
        </span>}
      <textarea
    className={`${dark ? "glass-input-dark" : "glass-input"} px-3 py-2 font-body text-[13px] min-h-[84px] ${errorText ? "border-error" : ""} ${className}`}
    {...rest}
  />
      {errorText && <span className="font-body text-[11.5px] text-error">{errorText}</span>}
      {!errorText && helperText && <span
    className={`font-body text-[11.5px] ${dark ? "text-dark-on-surface-variant" : "text-[#625B54]"}`}
  >
          {helperText}
        </span>}
    </label>;
};
export {
  GlassInput,
  GlassSelect,
  GlassTextarea
};
