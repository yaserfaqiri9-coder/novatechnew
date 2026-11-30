"use client";
import { useEffect, useRef } from "react";
import styles from "./Footer.module.css";

type Segment = { point: number[]; in: number[]; out: number[] };
type Wave = { width: number; height: number; paths: { segments: Segment[]; fill: string; gradient: null | { radial: boolean; origin: number[]; destination: number[]; stops: { offset: number; color: string }[] } }[] };
type Geometry = { desktop: Wave; mobile: Wave };

/** Native canvas uses the reference's captured curves, gradients and motion parameters. */
export default function FooterWave() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const wrapper = root.current;
    const context = element?.getContext("2d");
    if (!element || !wrapper || !context) return;
    const controller = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let geometry: Geometry | null = null;
    let frame = 0;
    let visible = false;
    let previous = 0;
    let start = 0;
    let time = 0;
    const draw = () => {
      if (!geometry) return;
      const mobile = innerWidth < 800;
      const wave = mobile ? geometry.mobile : geometry.desktop;
      const width = wrapper.clientWidth;
      const height = wrapper.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      if (!width || !height) return;
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (element.width !== pixelWidth || element.height !== pixelHeight) { element.width = pixelWidth; element.height = pixelHeight; }
      context.setTransform(pixelWidth / wave.width, 0, 0, pixelHeight / wave.height, 0, 0);
      context.clearRect(0, 0, wave.width, wave.height);
      const ys = mobile ? [100,45,50,50,50,82,87,82,50,50,50,45,100] : [100,18,30,24,55,38,55,60,62,82,87,82,62,60,55,38,55,24,30,18,100];
      const movable = mobile ? [1,2,10,11] : [2,3,4,5,15,16,17,18];
      const frequencies = [1.3,1.4,1.1,1.5,1.2,1,1.6];
      const amplitudes = [18,17,15,14.5,16,15.5,14];
      wave.paths.forEach((path, index) => {
        const points = path.segments.map((segment, i) => {
          let y = segment.point[1];
          if (movable.includes(i)) {
            const mirrored = i < Math.ceil(ys.length / 2 - 1) ? ys.length - i - 1 : i;
            const amplitude = (amplitudes[index] - (mobile ? 3 : 0)) * wave.height / height;
            y = ys[mirrored] / 100 * wave.height + Math.sin(time * (mobile ? 0.9 : 1.3) + (ys.length - mirrored) * frequencies[index]) * amplitude;
          }
          return [segment.point[0], y];
        });
        context.beginPath();
        context.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) {
          const before = path.segments[i - 1];
          const next = path.segments[i];
          context.bezierCurveTo(points[i - 1][0] + before.out[0], points[i - 1][1] + before.out[1], points[i][0] + next.in[0], points[i][1] + next.in[1], points[i][0], points[i][1]);
        }
        context.closePath();
        if (path.gradient) {
          const g = path.gradient;
          const radius = Math.hypot(g.destination[0] - g.origin[0], g.destination[1] - g.origin[1]);
          const gradient = g.radial ? context.createRadialGradient(g.origin[0],g.origin[1],0,g.origin[0],g.origin[1],radius) : context.createLinearGradient(g.origin[0],g.origin[1],g.destination[0],g.destination[1]);
          g.stops.forEach(stop => gradient.addColorStop(stop.offset, stop.color));
          context.fillStyle = gradient;
        } else context.fillStyle = path.fill;
        context.fill();
      });
      wrapper.dataset.waveReady = "true";
    };
    const step = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || reduced.matches) return;
      if (!start) start = now - time * 1000;
      if (now - previous >= 1000 / 30) { previous = now; time = (now - start) / 1000; draw(); }
      frame = requestAnimationFrame(step);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      start = 0;
      if (visible && !document.hidden && !reduced.matches && geometry) frame = requestAnimationFrame(step);
      else draw();
    };
    let loading = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !geometry && !loading) {
        loading = true;
        void fetch("/images/footer/wave-geometry.json", { signal: controller.signal }).then(response => {
          if (!response.ok) throw new Error("Wave data unavailable");
          return response.json() as Promise<Geometry>;
        }).then(data => { geometry = data; draw(); update(); }).catch(() => {});
      }
      update();
    }, { rootMargin: "150px 0px" });
    const resize = new ResizeObserver(() => draw());
    observer.observe(wrapper);
    resize.observe(wrapper);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => { controller.abort(); cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect(); reduced.removeEventListener("change", update); document.removeEventListener("visibilitychange", update); };
  }, []);
  return <div ref={root} className={styles.topWave} data-footer-motion="" aria-hidden="true">
    <picture><source media="(max-width: 799px)" srcSet="/images/footer/footer-wave-mobile.svg" />
      <img src="/images/footer/footer-wave-desktop.svg" alt="" width={1440} height={152} loading="lazy" />
    </picture>
    <canvas ref={canvas} />
  </div>;
}
