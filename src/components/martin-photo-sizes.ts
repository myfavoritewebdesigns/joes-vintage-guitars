// Match the ratio-weighted columns in MartinPhotoGallery and its 470px height cap.
export function martinGallerySizes(ratio: number, totalRatio: number, count: number, rowWidth: number, photoWidth: number, beside: boolean, rotationScale = 1) {
  const share = ratio / totalRatio;
  const gap = 24 * (count - 1);
  const mobile = beside ? 'calc(100vw - 44px)' : `min(calc(100vw - 44px), ${photoWidth}px)`;
  const fluid = beside
    ? `calc(${100 / 2.15 * share}vw - ${(112 / 2.15 + gap) * share}px)`
    : `calc(${100 * share}vw - ${(64 + gap) * share}px)`;
  const cap = beside ? ((1116 - 48) / 2.15 - gap) * share : Math.min((Math.min(1116, rowWidth) - gap) * share, photoWidth);
  const scale = (value: string) => rotationScale === 1 ? value : `calc((${value}) * ${rotationScale})`;
  return `(max-width: 767px) ${scale(mobile)}, (max-width: 1179px) ${scale(beside ? fluid : `min(${fluid}, ${cap}px)`)}, ${Math.ceil(cap * rotationScale)}px`;
}
