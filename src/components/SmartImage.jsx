import { useEffect, useRef, useState } from "react";
import { IMAGE_MAP } from "../data/seedData";

/**
 * Maps hosted product full-resolution WebP URLs (`*_full.webp`, ~228 KB avg)
 * to their existing 300x300 thumbnail sibling (`*_thumb.webp`, ~21 KB avg).
 * Falls back cleanly to `_full.webp` via onError if a thumb ever fails.
 */
function toThumbCandidate(url) {
  if (!url || typeof url !== "string") return "";
  if (url.includes("_full.webp")) {
    return url.replace("_full.webp", "_thumb.webp");
  }
  return url;
}

const API_BASE = (import.meta.env?.VITE_API_BASE_URL || "").replace(/\/$/, "");
function resolveAssetUrl(url) {
  if (!url || typeof url !== "string") return "";
  const clean = url.trim();
  if (clean.startsWith("/uploads/") && API_BASE) {
    return `${API_BASE}${clean}`;
  }
  return clean;
}

const SmartImage = ({
  imageKey,
  src,
  alt,
  className = "",
  style,
  strictSrc = false,
  variant = "thumb",
  priority = false,
  sizes
}) => {
  const imgRef = useRef(null);
  const meta = IMAGE_MAP[imageKey] ?? IMAGE_MAP.rudraksha;
  const resolvedInputSrc = resolveAssetUrl(src);
  const hasExplicitSrc = Boolean(resolvedInputSrc.length > 0);
  const preferredSrc = hasExplicitSrc
    ? variant === "full"
      ? resolvedInputSrc
      : toThumbCandidate(resolvedInputSrc)
    : "";

  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setAttempt(0);
    setLoaded(Boolean(imgRef.current?.complete && imgRef.current?.naturalWidth > 0));
  }, [src, imageKey, variant]);

  // Build ordered fallback chain: [thumb -> full -> meta.src]
  // Note: strictSrc only prevents falling back to meta.src when an explicit src WAS provided.
  const chain = [];
  if (preferredSrc) chain.push(preferredSrc);
  if (hasExplicitSrc && src !== preferredSrc) chain.push(src);
  if ((!strictSrc || !hasExplicitSrc) && meta?.src) chain.push(meta.src);

  const resolvedSrc = chain[attempt] || "";

  if (!resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5EFE4] text-light-on-surface-variant p-4 text-center ${className}`}
        role="img"
        aria-label={alt || meta.alt}
      >
        <span className="material-symbols-outlined text-[28px] opacity-45 mb-1" aria-hidden="true">
          auto_awesome
        </span>
        <span className="font-label text-[11px] leading-tight max-w-[160px] truncate opacity-75">
          {alt || meta.alt}
        </span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={resolvedSrc}
      alt={alt || meta.alt}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (attempt + 1 < chain.length) {
          setAttempt((a) => a + 1);
        } else {
          setAttempt(chain.length);
        }
      }}
      style={style}
      className={`${className} opacity-100 transition-opacity duration-200`}
    />
  );
};

export { SmartImage, toThumbCandidate };
