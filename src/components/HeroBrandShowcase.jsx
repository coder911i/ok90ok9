import heroBotanicalFrame from "../assets/images/hero_botanical_frame_1798458001137.jpg";

const HeroBrandShowcase = () => {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden select-none pointer-events-none"
    >
      {/* Static serene 2D illustrated Vedic floral & mandala perimeter artwork (upright, flush with top) */}
      <img
        src={heroBotanicalFrame}
        alt=""
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover object-top opacity-88"
      />

      {/* Clean straight hairline accents framing the upright composition */}
      <div className="hidden sm:block absolute inset-x-0 top-0 h-[1px] bg-[#C3A362]/45" />
      <div className="hidden sm:block absolute inset-x-0 bottom-0 h-[1px] bg-[#C3A362]/35" />
    </div>
  );
};

export { HeroBrandShowcase };
