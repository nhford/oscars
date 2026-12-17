import Image, { type ImageProps } from "next/image";

// Insets in percent of the original frame, clockwise from the top.
// Only reviewed images are clipped. Thin lines need a little extra room
// because Next's thumbnail resampling blends them into the adjacent pixels.
const edges: Record<string, [number, number, number, number]> = {
  "/2023/scene/brb0.png": [0, 0, 0.5, 0],
  "/2023/scene/ing0.png": [0, 0, 0.75, 0],
  "/2023/scene/pre0.png": [0, 0, 0.75, 0],
  "/2023/scene/rpa0.png": [0.75, 0, 0.75, 0],
  "/2023/scene/sv20.png": [0.75, 0, 0.75, 0],
  "/2023/supp/cwa_ing.png": [0, 1, 0, 0],
  "/2023/supp/hja_six.png": [0, 1, 0, 0],
  "/2023/supp/jgo_jur.png": [0, 1, 0, 0],
  "/2023/supp/jks_whp.png": [0, 1, 0, 0],
  "/2023/supp/mcn_pre.png": [0.75, 1, 0, 1],
  "/2024/actor/fmc_frg.png": [0, 0.75, 1, 0.75],
  "/2024/actor/jgy_zdc.png": [0, 0, 0, 0.75],
  "/2024/actor/mbr_gdf.png": [0, 0, 0.75, 0.75],
  "/2024/actor/pne_com.png": [0, 0, 0.75, 0.75],
  "/2024/actor/rre_dpw.png": [0.5, 0, 0, 1],
  "/2024/actor/twa_wwd.png": [0, 0, 0, 0.75],
  "/2024/scene/dju0.png": [0.75, 0, 0, 0],
  "/2024/scene/puf0.png": [0, 0, 0.75, 0],
  "/2024/supp/jla_amh.png": [0, 0, 0, 0.75],
  "/2024/film/BTM.jpg": [0.5, 0, 0.5, 0],
  "/2024/film/WPA.jpg": [0, 0, 0.75, 0],
  "/2024/film/ZDC.jpg": [0.5, 0.5, 0.5, 0.5],
  "/2025/actor/jfo_sol.png": [0.75, 0, 0, 0],
  "/2025/actor/kwi_esm.png": [0.75, 0, 0, 0],
  "/2025/film/KO3.jpg": [0.5, 0, 0.5, 0],
  "/2025/film/STA.jpg": [2, 3, 2, 3],
  "/2025/film/THG.jpg": [0, 0, 0.75, 0],
  "/2025/scene/sol0.png": [0, 0, 0.75, 0],
  "/2025/scene/tit0.png": [0, 0, 0.75, 0],
  "/2025/supp/bre_bgn.png": [0, 0, 0, 2.5],
};

export default function ArchiveImage({
  src,
  alt,
  style,
  ...props
}: ImageProps) {
  if (
    typeof src === "string" &&
    src.startsWith("https://images.metahub.space/")
  ) {
    return (
      <Image
        {...props}
        alt={alt}
        src={src}
        unoptimized
        referrerPolicy="no-referrer"
        onError={(event) => {
          const img = event.currentTarget;
          if (!img.src.endsWith("/no.svg")) img.src = "/no.svg";
        }}
      />
    );
  }
  const crop = typeof src === "string" && edges[src];
  if (!crop) return <Image {...props} src={src} alt={alt} style={style} />;

  // Keep the image undistorted and fill its original box. Center the extra
  // trim along the shorter axis and leave the other edge in place.
  const [top, right, bottom, left] = crop;
  const trim = Math.max(left + right, top + bottom);
  const x = (trim + left - right) / 2;
  const y = (trim + top - bottom) / 2;
  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      style={{
        ...style,
        clipPath: `inset(${y}% ${trim - x}% ${trim - y}% ${x}% round var(--image-radius, 6px))`,
        transformOrigin: `${(100 * x) / trim}% ${(100 * y) / trim}%`,
        transform: `scale(${100 / (100 - trim)})`,
      }}
    />
  );
}
