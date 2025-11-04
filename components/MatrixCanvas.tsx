"use client";

import { useEffect, useMemo, useRef } from "react";

type Stream = {
  x: number;
  y: number;
  speed: number;
  glyphSize: number;
  tailLength: number;
  hue: number;
};

const GLYPH_SET =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export default function MatrixCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const streamsRef = useRef<Stream[]>([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const p5InstanceRef = useRef<any>(null);

  const glyphs = useMemo(() => GLYPH_SET.split(""), []);

  useEffect(() => {
    let script: HTMLScriptElement | null = null;

    const handlePointerMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: event.clientX,
        y: event.clientY,
        active: true
      };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    const attachSketch = () => {
      const P5 = (window as any).p5;
      if (!P5 || !containerRef.current) return;

      const sketch = (p: any) => {
        let width = 0;
        let height = 0;
        let glyphSize = 20;
        const bgAlpha = 230;

        const initStreams = () => {
          width = containerRef.current?.offsetWidth ?? window.innerWidth;
          height = containerRef.current?.offsetHeight ?? window.innerHeight;
          glyphSize = Math.max(16, Math.min(width, height) / 35);
          const columns = Math.floor(width / glyphSize);
          streamsRef.current = Array.from({ length: columns }, (_, i) => {
            const x = i * glyphSize + glyphSize / 2;
            return {
              x,
              y: p.random(-height, 0),
              speed: p.random(2.5, 6),
              glyphSize,
              tailLength: Math.floor(p.random(12, 28)),
              hue: p.random(110, 140)
            };
          });
        };

        p.setup = () => {
          initStreams();
          const canvas = p.createCanvas(width, height);
          canvas.parent(containerRef.current!);
          p.frameRate(60);
          p.textFont("monospace");
          p.colorMode(p.HSB, 360, 100, 100, 255);
          p.noStroke();
        };

        p.windowResized = () => {
          initStreams();
          p.resizeCanvas(width, height);
        };

        const drawStream = (stream: Stream, index: number) => {
          const pointer = pointerRef.current;
          const distanceToPointer = p.dist(stream.x, stream.y, pointer.x, pointer.y);
          const attractionRadius = glyphSize * 5;
          const interactionBoost =
            pointer.active && distanceToPointer < attractionRadius
              ? p.map(distanceToPointer, 0, attractionRadius, 2.3, 1, true)
              : 1;

          const speedVariance = p.sin(p.millis() * 0.0008 + index) * 0.3;
          const speed = (stream.speed + speedVariance) * interactionBoost;
          stream.y += speed * (pointer.active ? 1.12 : 1);

          if (stream.y - stream.tailLength * glyphSize > height) {
            stream.y = p.random(-200, -50);
            stream.speed = p.random(2.5, 6);
            stream.tailLength = Math.floor(p.random(12, 28));
            stream.hue = p.random(110, 140);
          }

          for (let i = 0; i < stream.tailLength; i++) {
            const yPos = stream.y - i * glyphSize;
            if (yPos < -glyphSize) continue;
            if (yPos > height + glyphSize) break;

            const char = glyphs[Math.floor(p.random(glyphs.length))];
            const head = i === 0;
            const brightness = head ? 100 : p.map(i, 0, stream.tailLength, 80, 10, true);
            const alpha = head ? 255 : p.map(i, 0, stream.tailLength, 210, 30, true);
            const hue =
              pointer.active && distanceToPointer < glyphSize * 3
                ? 160
                : stream.hue + p.random(-4, 4);

            p.fill(hue, 90, brightness, alpha);
            p.textSize(stream.glyphSize * (head ? 1.1 : 1));
            p.text(char, stream.x, yPos);
          }
        };

        p.draw = () => {
          p.background(120, 100, 5, bgAlpha);

          streamsRef.current.forEach((stream, idx) => {
            drawStream(stream, idx);
          });

          if (pointerRef.current.active) {
            p.push();
            p.blendMode(p.ADD);
            const radius = glyphSize * 2.5;
            const gradientSteps = 8;
            for (let i = gradientSteps; i >= 0; i--) {
              const t = i / gradientSteps;
              p.fill(140, 80, p.map(t, 0, 1, 100, 40), p.map(t, 0, 1, 200, 0));
              p.circle(pointerRef.current.x, pointerRef.current.y, radius * t);
            }
            p.pop();
          }
        };
      };

      p5InstanceRef.current = new P5(sketch);
    };

    const ensureP5 = () => {
      if (typeof window === "undefined") return;
      if ((window as any).p5) {
        attachSketch();
        return;
      }

      script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/p5@1.9.0/lib/p5.min.js";
      script.async = true;
      script.onload = attachSketch;
      document.body.appendChild(script);
    };

    ensureP5();

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerdown", handlePointerMove);
    window.addEventListener("pointerup", handlePointerLeave);
    window.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerLeave);
      window.removeEventListener("pointerleave", handlePointerLeave);
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove();
        p5InstanceRef.current = null;
      }
      if (script && script.parentElement) {
        script.parentElement.removeChild(script);
      }
    };
  }, [glyphs]);

  return <div ref={containerRef} className="matrix-canvas" />;
}
