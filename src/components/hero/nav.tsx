"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import type { Content } from "@/lib/content";
import { SITE } from "@/lib/site";

const LANGUAGES = [
  { lang: "ru", path: "/", label: "RU", name: "Русский" },
  { lang: "ky", path: "/ky", label: "KG", name: "Кыргызча" },
];

export function Nav({ t }: { t: Content }) {
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);
  const [atContact, setAtContact] = useState(false);
  const header = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const hero = header.current?.closest(".hero");
    const contact = document.getElementById("contact");
    if (!hero || !contact) return;
    // "Past" once the hero has scrolled above the header's own height.
    const heroObserver = new IntersectionObserver(
      ([entry]) => setPast(!entry.isIntersecting),
      { rootMargin: "-72px 0px 0px 0px" },
    );
    const contactObserver = new IntersectionObserver(([entry]) => setAtContact(entry.isIntersecting));
    heroObserver.observe(hero);
    contactObserver.observe(contact);
    return () => {
      heroObserver.disconnect();
      contactObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus({ preventScroll: true });
    };
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="hero-nav" ref={header} data-solid={past || undefined}>
      <a href="#top" className="hero-logo"><Logo /></a>
      <nav id="site-menu" aria-label={t.nav.label} className="hero-links" data-open={open || undefined}>
        <a href="#projects" onClick={close}>{t.nav.projects}</a>
        <a href="#price" onClick={close}>{t.nav.price}</a>
        <a href="#timeline" onClick={close}>{t.nav.timeline}</a>
        <a href="#contact" onClick={close}>{t.nav.contact}</a>
        {!!SITE.phone && (
          <>
            <a href={SITE.phoneHref} onClick={close} className="hero-phone" aria-label={`${t.nav.call}: ${SITE.phone}`}>{SITE.phone}</a>
            <a href={SITE.whatsappHref} onClick={close} className="hero-chat" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </>
        )}
        <a href={SITE.telegramHref} onClick={close} className={SITE.phone ? "hero-chat" : undefined} target="_blank" rel="noopener noreferrer">Telegram</a>
      </nav>
      <div className="hero-langs" role="group" aria-label={t.nav.language}>
        {LANGUAGES.map(({ lang, path, label, name }) => (
          <Link
            key={lang}
            href={path}
            hrefLang={lang}
            lang={lang}
            aria-label={`${label}, ${name}`}
            aria-current={lang === t.lang ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </div>
      {past && !atContact && (
        <a href="#contact" className="btn hero-cta" onClick={close}>{t.cta}</a>
      )}
      <button
        ref={button}
        type="button"
        className="hero-menu"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden={open}>{t.nav.menu}</span>
        <span aria-hidden={!open}>{t.nav.close}</span>
      </button>
    </header>
  );
}
