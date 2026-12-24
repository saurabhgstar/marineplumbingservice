"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
/* An image that steps aside if its file is missing, instead of showing a broken icon. */
export default function Photo(p: ImageProps) {
  const [bad, setBad] = useState(false);
  return bad ? <span className="photo-missing" role="img" aria-label={p.alt} /> : <Image {...p} onError={() => setBad(true)} />;
}
