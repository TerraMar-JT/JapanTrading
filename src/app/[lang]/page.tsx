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
  { src: "/coffee-harvest.jpeg", cap: "Coffee harvest" },
  { src: "/slide-7.jpeg", cap: "Andean valleys & orchards" },
  { src: "/slide-3.jpg", cap: "Coffee plantations" },
];

const bizMedia = [
  { img: "/cargo-ship.png", top: false, path: "/business" },
  { img: "/terramar-1.png", top: true, path: "/terramar" },
  { img: "/tokyo-skyline.jpg", top: false, path: "/consulting" },
];

const PANELS = 4;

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
  const horizontalRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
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

  useEffect(() => {
    const outer = horizontalRef.current;
    const track = trackRef.current;
    if (!outer || !track) return;

    const isDesktop = () => window.matchMedia("(min-width:901px)").matches;
    const setHeight = () => {
      outer.style.height = isDesktop() ? `${PANELS * 100}vh` : "auto";
    };
    setHeight();

    const onScroll = () => {
      if (!isDesktop()) {
        track.style.transform = "none";
        if (progressRef.current) progressRef.current.style.opacity = "0";
        if (countRef.current) countRef.current.style.opacity = "0";
        return;
      }
      const rect = outer.getBoundingClientRect();
      const scrollable = outer.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const p = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      const maxX = track.scrollWidth - window.innerWidth;
      track.style.transform = `translateX(${-p * maxX}px)`;
      const active = rect.top <= 0 && rect.bottom >= window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.opacity = active ? "1" : "0";
        progressRef.current.style.width = `${p * 100}%`;
      }
      if (countRef.current) {
        countRef.current.style.opacity = active ? "1" : "0";
        const idx = Math.min(PANELS, Math.floor(p * PANELS + 0.0001) + 1);
        const b = countRef.current.querySelector("b");
        if (b) b.textContent = String(idx).padStart(2, "0");
      }
    };

    const onResize = () => {
      setHeight();
      onScroll();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <main>
      {/* ===== HERO ===== */}
      <section className="hero" id="top">
        {slides.map((s, i) => (
          <div key={s.src} className={`hero__slide ${i === current ? "hero__slide--active" : ""}`}>
            <Image src={s.src} alt="" fill priority={i === 0} sizes="100vw" style={{ objectFit: "cover" }} />
          </div>
        ))}
        <div className="hero__frame" />
        <div className="hero__inner">
          <span className="eyebrow hero__eyebrow">{h.heroEyebrow}</span>
          <h1 className="display hero__title">
            {h.heroTitleLead}
            <br />
            <em>{h.heroTitleEm}</em>
          </h1>
          <div className="hero__meta">
            <div className="hero__lead">
              <p className="hero__sub">{h.heroSub}</p>
              <a className="hero__cta" href="#business">
                {h.heroCta} <span>→</span>
              </a>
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
          <div className="biz-head">
            <span className="eyebrow">{h.business.label}</span>
            <h2>{h.business.title}</h2>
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
            <div className="mission__mark" />
            <span className="eyebrow eyebrow--center">{h.mission.label}</span>
            <blockquote className="mission__quote">{h.mission.quote}</blockquote>
            <p className="mission__desc">{h.mission.description}</p>
          </FadeIn>
        </div>
      </section>

      {/* ===== HORIZONTAL SCROLL ===== */}
      <div ref={horizontalRef} className="hscroll" style={{ height: `${PANELS * 100}vh` }}>
        <div className="hscroll__sticky">
          <div ref={trackRef} className="hscroll__track">

            {/* Panel 1: Corridor */}
            <section className="panel panel--sumi" id="corridor">
              <div className="panel__inner">
                <div className="corridor">
                  <div className="corridor__text">
                    <span className="eyebrow">{h.corridor.label}</span>
                    <div className="corridor__big">10,000 km<small>Supply Corridor</small></div>
                    <p>{h.corridor.text1}</p>
                    <p>{h.corridor.text2}</p>
                    <div className="corridor__hi">{h.corridor.highlight}</div>
                  </div>
                  <div className="corridor__map">
                    <img src="/latin_america_transparent.png" alt={h.corridor.mapAlt} />
                  </div>
                </div>
              </div>
              <div className="sidehint">{h.scroll}<i /></div>
            </section>

            {/* Panel 2: TerraMar showcase */}
            <section className="panel panel--white" id="terramar">
              <div className="panel__inner">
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
              </div>
            </section>

            {/* Panel 3: Why */}
            <section className="panel panel--sumi" id="why">
              <div className="panel__inner">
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
              </div>
            </section>

            {/* Panel 4: Contact */}
            <section className="panel panel--contact" id="contact-cta">
              <div className="panel__inner">
                <div className="contact-panel">
                  <span className="eyebrow eyebrow--center">{h.contact.label}</span>
                  <h2 className="p-title">{h.contact.title}</h2>
                  <p className="p-sub" style={{ margin: "0 auto" }}>{h.contact.text}</p>
                  <Link className="contact-panel__btn" href={href("/contact")}>{h.contact.cta}</Link>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
      <div ref={progressRef} className="hscroll__progress" />
      <span ref={countRef} className="hscroll__count"><b>01</b> / {String(PANELS).padStart(2, "0")}</span>
    </main>
  );
}
