import { CornerMandala, StarSparkle } from "./ShopByRashiBanner";

const HeritageSectionBackdrop = ({ subtle = false }) => {
  const mandalaOpacity = subtle ? "opacity-35" : "opacity-60";
  const starOpacity = subtle ? "opacity-45" : "opacity-70";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <CornerMandala
        className={`absolute -top-20 -left-20 sm:-top-24 sm:-left-24 w-[190px] h-[190px] sm:w-[270px] sm:h-[270px] lg:w-[320px] lg:h-[320px] ${mandalaOpacity}`}
      />
      <CornerMandala
        className={`absolute -top-20 -right-20 sm:-top-24 sm:-right-24 w-[190px] h-[190px] sm:w-[270px] sm:h-[270px] lg:w-[320px] lg:h-[320px] -scale-x-100 ${mandalaOpacity}`}
      />
      <CornerMandala
        className={`hidden sm:block absolute -bottom-24 -left-24 lg:-bottom-28 lg:-left-28 w-[220px] h-[220px] lg:w-[300px] lg:h-[300px] -scale-y-100 ${mandalaOpacity}`}
      />
      <CornerMandala
        className={`hidden sm:block absolute -bottom-24 -right-24 lg:-bottom-28 lg:-right-28 w-[220px] h-[220px] lg:w-[300px] lg:h-[300px] -scale-x-100 -scale-y-100 ${mandalaOpacity}`}
      />
      <StarSparkle size={16} className={`absolute top-8 left-[7%] sm:left-[13%] ${starOpacity}`} />
      <StarSparkle size={20} className={`absolute top-12 right-[7%] sm:right-[13%] ${starOpacity}`} />
      <StarSparkle size={14} className={`hidden sm:block absolute bottom-9 left-[11%] ${starOpacity}`} />
      <StarSparkle size={18} className={`hidden sm:block absolute bottom-10 right-[11%] ${starOpacity}`} />
    </div>
  );
};

export { HeritageSectionBackdrop };
