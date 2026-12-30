"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";

interface FallbackImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc: string;
}

export default function FallbackImage({
  src,
  fallbackSrc,
  alt,
  ...rest
}: FallbackImageProps) {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <Image
      {...rest}
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
    />
  );
}

