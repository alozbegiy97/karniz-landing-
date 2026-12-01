"use client";

import { useState, type FormEvent } from "react";
import type { Content } from "@/lib/content";
import { SITE } from "@/lib/site";

/** No backend: the form opens a WhatsApp or Telegram chat with a ready message. */
export function ContactForm({ t }: { t: Content["form"] }) {
  const [chatHref, setChatHref] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const whatsapp = button?.value === "whatsapp" && !!SITE.phone;
    const base = whatsapp ? SITE.whatsappHref : SITE.telegramHref;
    const text = [
      t.greeting,
      `${t.name}: ${data.get("name")}`,
      `${t.phone}: ${data.get("phone")}`,
      `${t.area}: ${data.get("area")}`,
      `${t.plot}: ${data.get("plot")}`,
    ].join("\n");
    const href = `${base}?text=${encodeURIComponent(text)}`;
    window.open(href, "_blank", "noopener");
    setChatHref(href);
  };

  return (
    <form onSubmit={submit} className="form">
      <label>
        {t.name}
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        {t.phone}
        <input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+996" required />
      </label>
      <label>
        {t.area}
        <select name="area" defaultValue={t.areas[1]}>
          {t.areas.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <label>
        {t.plot}
        <select name="plot" defaultValue={t.plots[0]}>
          {t.plots.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      {!!SITE.phone && <button className="btn" type="submit" value="whatsapp">{t.whatsapp}</button>}
      <button className={SITE.phone ? "btn btn-outline" : "btn btn-wide"} type="submit" value="telegram">{t.telegram}</button>
      <p role="status" className="form-note">
        {chatHref ? (
          <>
            {t.sent}{" "}
            <a href={chatHref} target="_blank" rel="noopener noreferrer">{t.sentLink}</a>.
          </>
        ) : (
          t.note
        )}
      </p>
    </form>
  );
}
