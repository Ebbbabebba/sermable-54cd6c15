import { useEffect, useRef } from "react";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";

/** Decorative contour waves, independent of onboarding state. */
export function OnboardingWaves() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const styles = getComputedStyle(canvas);
    const colors = ["--onboarding-wave-blue", "--onboarding-wave-sky", "--onboarding-wave-rose", "--onboarding-wave-pink"]
      .map(token => `hsl(${styles.getPropertyValue(token).trim()})`);
    const strongColors = ["--onboarding-wave-blue-strong", "--onboarding-wave-sky-strong", "--onboarding-wave-rose-strong", "--onboarding-wave-pink-strong"]
      .map(token => `hsl(${styles.getPropertyValue(token).trim()})`);
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastPaint = 0;
    let elapsed = 0;
    const perlin = new ImprovedNoise();

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const spacing = 10;
      const time = elapsed / 1000 * 0.025;
      const scale = Math.max(width, 650);
      const amplitude = Math.min(height * 0.26, 190);
      const margin = Math.ceil(amplitude * 1.6 / spacing);
      for (let line = -margin; line < height / spacing + margin; line++) {
        const baseline = line * spacing;
        const band = Math.floor((line + margin) / 9) % colors.length;
        const emphasis = Math.pow(0.5 + 0.5 * Math.sin(line * 0.59), 5);
        const highlight = 0.2 + 0.6 * (0.5 + perlin.noise(3.7, baseline / scale * 2, time * 0.4));
        const ink = context.createLinearGradient(0, 0, Math.max(width, 1), 0);
        ink.addColorStop(0, colors[band]);
        ink.addColorStop(Math.max(0, highlight - 0.18), colors[band]);
        ink.addColorStop(highlight, strongColors[band]);
        ink.addColorStop(Math.min(1, highlight + 0.18), colors[band]);
        ink.addColorStop(1, colors[band]);
        context.strokeStyle = ink;
        context.globalAlpha = 0.3 + emphasis * 0.55;
        context.lineWidth = 1.1 + emphasis * 0.45;
        context.beginPath();
        for (let x = -8; x <= width + 8; x += 8) {
          const position = x / scale * 2.7;
          const depth = baseline / scale * 1.3;
          // A shared drifting field keeps adjacent contours coherent, while
          // domain warping and finer octaves break up regular sine-wave crests.
          const warp = perlin.noise(position * 0.65 + 8.4, depth * 0.7, time * 0.6);
          const broad = perlin.noise(position + warp * 0.85, depth + 2.8, time);
          const detail = perlin.noise(position * 2.1 + 12.3, depth * 1.5, time * 0.8);
          const fine = perlin.noise(position * 4.2, depth * 2.2 + 6.1, time * 0.55);
          const y = baseline + amplitude * (broad * 1.65 + detail * 0.38 + fine * 0.09);
          if (x === -8) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.stroke();
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const animate = (now: number) => {
      if (now - lastPaint >= 33) {
        elapsed += Math.min(now - lastPaint, 50);
        lastPaint = now;
        draw();
      }
      frame = requestAnimationFrame(animate);
    };
    const syncMotion = () => {
      cancelAnimationFrame(frame);
      if (!reducedMotion.matches && !document.hidden) {
        lastPaint = performance.now();
        frame = requestAnimationFrame(animate);
      } else draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="onboarding__waves" aria-hidden="true" />;
}