import {useEffect, useRef} from 'react';
import {drawSkinPreview} from '../game/renderer';
import type {SkinDef} from '../game/types';

interface SkinPreviewProps {
  skin: SkinDef;
  scale?: number;
  width?: number;
  height?: number;
}

export function SkinPreview({skin, scale = 1, width = 96, height = 56}: SkinPreviewProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawSkinPreview(ctx, width / 2 - 4, height / 2 + 2, skin, scale);
  }, [skin, scale, width, height]);

  return (
    <canvas
      ref={ref}
      style={{width, height}}
      className="block shrink-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
