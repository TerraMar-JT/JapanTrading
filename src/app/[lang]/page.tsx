"use client";

import { use, useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import FadeIn from "@/app/components/FadeIn";
import { defaultLocale, isValidLocale, localizedHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import en from "@/i18n/dictionaries/en";
import es from "@/i18n/dictionaries/es";
import ja from "@/i18n/dictionaries/ja";

const dictionaries: Record<Locale, Dictionary> = { en, es, ja };

const slides = [
  { src: "/cherries.png", cap: "Cherries · Andean orchard" },
  { src: "/seafood.jpeg", cap: "Sustainable seafood" },
  { src: "/slide-2.jpeg", cap: "Salt terraces · Peru" },
  { src: "/coffee-clouds.png", cap: "Coffee farms under the clouds" },
  { src: "/slide-7.jpeg", cap: "Andean valleys & orchards" },
  { src: "/coffee-harvest-2.jpeg", cap: "Coffee cherries" },
];

const bizMedia = [
  { img: "/cargo-ship.png", top: false, path: "/business" },
  { img: "/terramar-1.png", top: true, path: "/terramar" },
  { img: "/tokyo-skyline.jpg", top: false, path: "/consulting" },
];

export default function Home({
  params: paramsPromise,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: langParam } = use(paramsPromise);
  const lang: Locale = isValidLocale(langParam) ? langParam : defaultLocale;
  const dict = dictionaries[lang];
  const h = dict.home;
  const href = (path: string) => localizedHref(path, lang);

  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback((n: number) => {
    setCurrent((n + slides.length) % slides.length);
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
  }, []);

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [resetTimer]);

  return (
    <main>
      {/* ===== HERO ===== */}
      <section className="hero" id="top">
        {slides.map((s, i) => (
          <div key={s.src} className={`hero__slide ${i === current ? "hero__slide--active" : ""}`}>
            <Image src={s.src} alt="" fill priority={i === 0} sizes="100vw" style={{ objectFit: "cover" }} />
          </div>
        ))}
        <div className="hero__inner">
          <h1 className="display hero__title">
            {h.heroTitleLead}
            <br />
            <em>{h.heroTitleEm}</em>
          </h1>
          <div className="hero__meta">
            <div className="hero__lead">
              <p className="hero__sub">{h.heroSub}</p>
              <a className="hero__cta" href="#business">{h.heroCta} <span>→</span></a>
            </div>
            <div className="hero__slidemeta">
              <div className="hero__counter">
                <b>{String(current + 1).padStart(2, "0")}</b> / {String(slides.length).padStart(2, "0")}
              </div>
              <div className="hero__caption">{slides[current].cap}</div>
              <div className="hero__arrows">
                <button aria-label="Previous slide" onClick={() => { go(current - 1); resetTimer(); }}>‹</button>
                <button aria-label="Next slide" onClick={() => { go(current + 1); resetTimer(); }}>›</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WHAT WE DO ===== */}
      <section className="biz-section" id="business">
        <div className="wrap">
          <div className="biz-top">
            <div className="biz-head">
              <span className="eyebrow">{h.business.label}</span>
              <h2>{h.business.title}</h2>
            </div>
            <a className="portal-btn" href="/client-portal/portal.html" aria-label="Client Portal login">
              <span className="portal-btn__left">
                <svg className="portal-btn__key" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="7.5" cy="7.5" r="4" />
                  <line x1="10.3" y1="10.3" x2="20" y2="20" />
                  <line x1="17.2" y1="17.2" x2="19.6" y2="14.8" />
                  <line x1="14.6" y1="14.6" x2="16.6" y2="12.6" />
                </svg>
                <span className="portal-btn__title">Client Portal</span>
              </span>
              <span className="portal-btn__login">LOGIN <span className="arrow">→</span></span>
            </a>
          </div>
          <div className="bizp">
            {h.business.cards.map((card, i) => (
              <Link key={card.number} href={href(bizMedia[i].path)} className="bizp__card">
                <div className={`bizp__img ${bizMedia[i].top ? "bizp__img--top" : ""}`}>
                  <Image src={bizMedia[i].img} alt="" fill sizes="(max-width:900px) 100vw, 33vw" style={{ objectFit: "cover" }} />
                </div>
                <span className="bizp__num">{card.number}</span>
                <h3 className="bizp__title">{card.title} <span className="arr">↗</span></h3>
                <p className="bizp__text">{card.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== MISSION ===== */}
      <section className="mission">
        <div className="mission__wrap">
          <FadeIn>
            <span className="eyebrow eyebrow--center">{h.mission.label}</span>
            <blockquote className="mission__quote">{h.mission.quote}</blockquote>
            <p className="mission__desc">{h.mission.description}</p>
          </FadeIn>
        </div>
      </section>

      {/* ===== SUPPLY CORRIDOR ===== */}
      <section className="section section--sumi" id="corridor">
        <FadeIn className="wrap">
          <div className="corridor">
            <div className="corridor__text">
              <span className="eyebrow">{h.corridor.label}</span>
              <div className="corridor__big">10,000 km<small>Supply Corridor</small></div>
              <p>{h.corridor.text1}</p>
              <p>{h.corridor.text2}</p>
              <p>{h.corridor.text3}</p>
              <div className="corridor__hi">{h.corridor.highlight}</div>
            </div>
            <div className="corridor__map">
              <img src="/latin_america_transparent.png" alt={h.corridor.mapAlt} />
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ===== TERRAMAR ===== */}
      <section className="section section--white" id="terramar">
        <FadeIn className="wrap">
          <div className="split">
            <div className="tm-gallery">
              <div className="tm-shot tm-shot--a"><Image src="/terramar-1.png" alt="TerraMar discovery" fill sizes="40vw" style={{ objectFit: "cover", objectPosition: "top" }} /></div>
              <div className="tm-shot tm-shot--b"><Image src="/terramar-2.png" alt="TerraMar trading post" fill sizes="35vw" style={{ objectFit: "cover", objectPosition: "top" }} /></div>
              <span className="tm-tag">TerraMar platform</span>
            </div>
            <div className="split__text">
              <span className="badge">{h.terramar.badge}</span>
              <h2 className="p-title">{h.terramar.title}</h2>
              <p className="p-sub">{h.terramar.text}</p>
              <Link className="cta-line" href={href("/terramar")}>{h.terramar.cta} →</Link>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ===== WHY ===== */}
      <section className="section section--sumi" id="why">
        <FadeIn className="wrap">
          <div className="p-head">
            <span className="eyebrow">{h.why.label}</span>
            <h2 className="p-title" style={{ color: "#fff" }}>{h.why.title}</h2>
          </div>
          <div className="why">
            {h.why.items.map((item, i) => (
              <div className="why__item" key={i}>
                <span className="why__n">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="why__t">{item.title}</h3>
                <p className="why__x">{item.text}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* ===== CONTACT CTA (flows into footer) ===== */}
      <section className="cta-band cta-band--paper">
        <h2 className="h2">{h.contact.title}</h2>
        <p>{h.contact.text}</p>
        <Link className="btn" href={href("/contact")}>{h.contact.cta}</Link>
      </section>
    </main>
  );
}
