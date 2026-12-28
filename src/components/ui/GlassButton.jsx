const VARIANT_CLASSES = {
  primary: "btn-glass-primary",
  secondary: "btn-glass-secondary",
  gold: "btn-glass-gold",
  aqua: "bg-[#5A8759] text-white border border-[#5A8759] hover:bg-[#466D45] active:scale-[0.99]",
  outline: "bg-transparent text-[#221C18] border border-[#221C18] hover:bg-[#221C18] hover:text-white active:scale-[0.99]",
  ghost: "bg-transparent text-[#5E554D] border border-transparent hover:bg-[#F6F1E8] hover:text-[#8B4726] active:scale-[0.99]",
  danger: "bg-[#FDF3F1] text-[#B23F2D] border border-[#F0CFC9] hover:bg-[#B23F2D] hover:text-white active:scale-[0.99]",
  "dark-glass": "bg-white/10 text-white border border-white/35 hover:bg-white hover:text-[#221C18] active:scale-[0.99]"
};
const SIZE_CLASSES = {
  xs: "min-h-[32px] px-3 py-1 text-[11px] tracking-[0.04em]",
  sm: "min-h-[36px] px-4 py-1.5 text-[12px] tracking-[0.03em]",
  md: "min-h-[40px] px-5 py-2 text-[12.5px] tracking-[0.04em]",
  lg: "min-h-[46px] px-7 py-2.5 text-[13px] tracking-[0.05em]",
  icon: "min-h-[38px] min-w-[38px] p-1.5 justify-center"
};
const GlassButton = ({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  rounded = "lg",
  className = "",
  disabled,
  children,
  type = "button",
  ...rest
}) => {
  const radiusClass = rounded === "full" ? "rounded-full" : rounded === "xl" ? "rounded-[10px]" : rounded === "lg" ? "rounded-[8px]" : rounded === "none" ? "rounded-none" : "rounded-[6px]";
  return <button
    type={type}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center gap-1.5 font-label font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:pointer-events-none select-none ${radiusClass} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
    {...rest}
  >
      {loading ? <>
          <span
    className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
    aria-hidden="true"
  />
          <span>Processing...</span>
        </> : children}
    </button>;
};
export {
  GlassButton
};
