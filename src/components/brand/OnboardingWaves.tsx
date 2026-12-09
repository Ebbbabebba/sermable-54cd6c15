import { useEffect, useRef } from "react";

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
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastPaint = 0;
    let elapsed = 0;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const spacing = 12;
      const time = elapsed / 1000;
      for (let line = -14; line < height / spacing + 14; line++) {
        const baseline = line * spacing;
        const band = Math.floor((line + 14) / 9) % colors.length;
        context.strokeStyle = colors[band];
        context.globalAlpha = 0.24 + 0.16 * (0.5 + 0.5 * Math.sin(line * 0.24 + time * 0.3));
        context.lineWidth = 1.2;
        context.beginPath();
        for (let x = -8; x <= width + 8; x += 8) {
          const position = x / Math.max(width, 1);
          const depth = baseline / Math.max(height, 1);
          const amplitude = Math.min(height * 0.12, 90);
          const y = baseline
            + Math.sin(position * Math.PI * 2.5 + depth * 2.1 + time * 0.22) * amplitude
            + Math.sin(position * Math.PI * 4.1 - depth * 1.6 - time * 0.16) * amplitude * 0.36;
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