import Image from "next/image";
import { Hero } from "@/components/hero/hero";
import { Faq } from "@/components/faq";
import { ContactForm } from "@/components/contact-form";
import { Logo } from "@/components/logo";
import type { Content } from "@/lib/content";
import { jsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";
import skat from "@/images/skat.jpg";
import vystup from "@/images/vystup.jpg";
import gorizont from "@/images/gorizont.jpg";
import renderEvening from "@/images/render-evening.jpg";
import renderFacade from "@/images/render-facade.jpg";
import renderRoof from "@/images/render-roof.jpg";
import "./landing.css";

// Stock photos (Unsplash). Replace with photos of real houses when available.
const PHOTOS = [skat, vystup, gorizont];
// Renders of the house from the hero scene, in the order of `gallery.items`.
const RENDERS = [renderEvening, renderFacade, renderRoof];
const WEEKS = 30;
/** Start and end week of every item in `timeline.items`. */
const BARS = [[0, 5], [5, 9], [9, 15], [14, 17], [16, 21], [18, 24], [22, 30]];

export function Landing({ t }: { t: Content }) {
  return (
    <div id="top">
      {!SITE.demo && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(t) }} />}
      <Hero t={t} />
      <main>
        <section id="projects" className="section">
          <div className="section-head">
            <h2>{t.projects.title}</h2>
            <p>{t.projects.text}</p>
          </div>
          <div className="projects">
            {t.projects.items.map((item, i) => (
              <article key={item.name}>
                <Image
                  className="project-photo"
                  src={PHOTOS[i]}
                  alt={item.photo}
                  placeholder="blur"
                  sizes="(max-width: 800px) 92vw, 30vw"
                />
                <div className="project-details">
                  <div className="project-title">
                    <h3>{item.name}</h3>
                    <span>{item.area}</span>
                  </div>
                  <p>{item.rooms}</p>
                  <p>{item.term}</p>
                  <p className="project-cost">{item.cost}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section gallery-section">
          <div className="section-head">
            <h2>{t.gallery.title}</h2>
            <p>{t.gallery.text}</p>
          </div>
          <div className="gallery">
            {t.gallery.items.map((caption, i) => (
              <figure key={caption}>
                <Image
                  src={RENDERS[i]}
                  alt=""
                  placeholder="blur"
                  sizes={i === 0 ? "(max-width: 800px) 92vw, 62vw" : "(max-width: 800px) 92vw, 30vw"}
                />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="price" className="band">
          <div className="section price">
            <div>
              <h2>{t.price.title}</h2>
              <p className="lead">{t.price.text}</p>
              <dl className="rates">
                {t.price.rates.map(({ name, value }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="rates-note">{t.price.note}</p>
            </div>
            <div>
              <dl className="included">
                {t.price.included.map(({ name, text }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <h3>{t.price.extraTitle}</h3>
              <ul className="extra">
                {t.price.extra.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section id="timeline" className="section">
          <div className="section-head">
            <h2>{t.timeline.title}</h2>
            <p>{t.timeline.text}</p>
          </div>
          <ol className="gantt">
            {t.timeline.items.map((name, i) => {
              const [from, to] = BARS[i];
              const weeks = `${to - from} ${t.timeline.unit}`;
              return (
                <li key={name}>
                  <span className="lane-name">{name} <small>{weeks}</small></span>
                  <span className="lane" aria-hidden>
                    <i style={{ left: `${(from / WEEKS) * 100}%`, width: `${((to - from) / WEEKS) * 100}%` }}>
                      <span>{weeks}</span>
                    </i>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="section faq">
          <h2>{t.faq.title}</h2>
          <Faq items={t.faq.items} />
        </section>
      </main>

      <footer id="contact" className="contact">
        <div className="section contact-grid">
          <div>
            <h2>{t.contact.title}</h2>
            <p className="lead">{t.contact.text}</p>
            <p className="contact-lines">
              {!!SITE.phone && (
                <>
                  <a href={SITE.phoneHref}>{SITE.phone}</a>
                  <a href={SITE.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                </>
              )}
              <a href={SITE.telegramHref} target="_blank" rel="noopener noreferrer">Telegram: {SITE.telegram}</a>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              <span>{t.contact.address}</span>
            </p>
          </div>
          <ContactForm t={t.form} />
        </div>
        <div className="colophon">
          <Logo className="contact-logo" />
          <p>{t.contact.colophon}</p>
          {SITE.demo && <p className="demo-note">{t.contact.demo}</p>}
        </div>
      </footer>
    </div>
  );
}
