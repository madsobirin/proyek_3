"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#11261d"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#10b981" font-family="sans-serif" font-size="24" font-weight="700">FitLife.id</text></svg>',
  );

export function SafeImage({ src, alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      {...props}
      src={failed || !src ? FALLBACK_IMAGE : src}
      alt={alt}
      onError={() => {
        if (!failed) setFailed(true);
      }}
    />
  );
}
