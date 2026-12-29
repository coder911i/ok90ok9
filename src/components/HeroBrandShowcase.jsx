const HeroBrandShowcase = () => {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none"
    >
      <img
        src="/assets/aistudio/WhatsApp_Image_2026-12-29_at_4.09.03_PM_ffbf36bc.jpeg"
        alt=""
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        className="w-full h-full object-cover object-center opacity-100"
      />
    </div>
  );
};

export { HeroBrandShowcase };
