"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HouseScene } from "./house-scene";
import type { Content } from "@/lib/content";
import { Nav } from "./nav";
import facade from "@/images/render-facade.jpg";
import "./hero.css";

/** `level` is the height mark an architect would put on the section drawing. */
const STAGES = [
  { from: 0.09, level: "+2,800" },
  { from: 0.24, level: "+3,100" },
  { from: 0.38, level: "+5,900" },
  { from: 0.54, level: "+6,200" },
  { from: 0.68, level: "+6,200" },
] as const;
const FINAL_FROM = 0.88;
const NIGHT_FROM = 0.88;

const stageAt = (p: number) => {
  if (p >= FINAL_FROM) return STAGES.length;
  let i = -1;
  STAGES.forEach((stage, n) => {
    if (p >= stage.from) i = n;
  });
  return i;
};

export function Hero({ t }: { t: Content }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState(-1);
  const [night, setNight] = useState(false);

  useEffect(() => {
    const section = root.current;
    const el = canvas.current;
    if (!section || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let scene: HouseScene | undefined;
    let observer: ResizeObserver | undefined;
    let cancelled = false;
    const state = { p: 0 };

    // Same condition as the stacked layout in hero.css.
    const stacked = window.matchMedia("(max-aspect-ratio: 6/5)");
    const texts = [...section.querySelectorAll<HTMLElement>(".hero-copy, .hero-final, .hero-stages li")];
    const bottom = (item: HTMLElement) => item.offsetTop + item.offsetHeight;
    const textLimits = () =>
      stacked.matches
        ? { start: bottom(texts[0]), end: Math.max(...texts.slice(1).map(bottom)) }
        : null;

    const apply = () => {
      scene?.setProgress(state.p);
      section.style.setProperty("--dusk", String(gsap.utils.clamp(0, 1, (state.p - 0.78) / 0.16)));
      section.style.setProperty("--p", String(state.p));
      setStage(stageAt(state.p));
      setNight(state.p >= NIGHT_FROM);
    };

    let tween: gsap.core.Tween | undefined;

    import("./house-scene")
      .then(({ createHouseScene }) => {
        if (cancelled) return;
        scene = createHouseScene(el, textLimits);
        scene.resize();
        scene.setProgress(state.p);
        observer = new ResizeObserver(() => scene?.resize());
        observer.observe(el.parentElement!);
        texts.forEach((item) => observer?.observe(item));
        section.dataset.ready = "";
        gsap.registerPlugin(ScrollTrigger);
        tween = gsap.to(state, {
          p: 1,
          ease: "none",
          onUpdate: apply,
          scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.35 },
        });
      })
      .catch((error) => {
        // Keep the static preview and the regular page layout when the scene fails.
        console.warn("3D scene is unavailable", error);
      });

    return () => {
      cancelled = true;
      tween?.scrollTrigger?.kill();
      tween?.kill();
      observer?.disconnect();
      scene?.dispose();
      delete section.dataset.ready;
    };
  }, []);

  const final = stage === STAGES.length;

  return (
    <section ref={root} className="hero" data-night={night || undefined}>
      <div className="hero-frame">
        <Image
          className="hero-preview"
          src={facade}
          alt=""
          sizes="(max-width: 800px) 90vw, 48vw"
          loading="eager"
        />
        <div className="hero-dusk" aria-hidden />
        <canvas ref={canvas} className="hero-canvas" aria-hidden />

        <div className="hero-copy" data-hidden={stage >= 0 || undefined}>
          <h1>{t.hero.title}</h1>
          <p>{t.hero.text}</p>
          <div className="hero-actions">
            <a href="#contact" className="btn" tabIndex={stage >= 0 ? -1 : undefined}>{t.cta}</a>
            <a href="#projects" className="hero-projects" tabIndex={stage >= 0 ? -1 : undefined}>
              {t.nav.projects} <span aria-hidden>↓</span>
            </a>
          </div>
        </div>

        <ol className="hero-stages" aria-label={t.hero.stagesLabel}>
          {STAGES.map((item, i) => (
            <li key={item.from} data-on={i === stage || undefined}>
              <span className="hero-level">
                <svg viewBox="0 0 22 16" width="22" height="16" aria-hidden>
                  <path d="M2 1h18L11 14z" fill="currentColor" />
                </svg>
                {item.level}
              </span>
              <strong>{t.hero.stages[i].title}</strong>
              <span>{t.hero.stages[i].text}</span>
            </li>
          ))}
        </ol>

        <div className="hero-final" data-on={final || undefined}>
          <p className="hero-final-title">{t.hero.finalTitle}</p>
          <p>{t.hero.finalText}</p>
          <a href="#contact" className="btn" tabIndex={final ? undefined : -1}>{t.cta}</a>
        </div>

        <div className="hero-track" aria-hidden><i /></div>
      </div>

      <Nav t={t} />
    </section>
  );
}
