import type { Metadata } from "next";
import Image from "next/image";
import FadeIn from "@/app/components/FadeIn";
import PageHero from "@/app/components/PageHero";
import { localizedHref, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  return { title: dict.metadata.business.title };
}

export default async function BusinessPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  const t = dict.business;

  return (
    <main>
      <PageHero label={t.hero.label} title={t.hero.title} subtitle={t.hero.subtitle} band="/cherries.png" />

      {/* 01 Food Trading */}
      <section className="section">
        <FadeIn>
          <div className="wrap split">
            <div className="split__img">
              <Image src="/cargo-ship.png" alt={t.trading.imageAlt} width={800} height={600} style={{ width: "100%", height: "100%" }} />
            </div>
            <div className="split__text">
              <span className="num">{t.trading.number}</span>
              <h2 className="h2">{t.trading.title}</h2>
              <p className="lead">{t.trading.text1}</p>
              <p className="lead" style={{ marginTop: "1.2rem" }}>{t.trading.text2}</p>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* 02 TerraMar */}
      <section className="section section--white">
        <FadeIn>
          <div className="wrap split split--rev">
            <div className="split__img split__img--shot">
              <Image src="/terramar-1.png" alt={t.terramar.imageAlt} width={800} height={600} style={{ width: "100%", height: "auto" }} />
            </div>
            <div className="split__text">
              <span className="num">{t.terramar.number}</span>
              <h2 className="h2">{t.terramar.title}</h2>
              <p className="lead">{t.terramar.text}</p>
              <a className="cta-line" href={localizedHref("/terramar", lang as Locale)}>{t.terramar.cta} &rarr;</a>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* Corridor */}
      <section className="section section--sumi">
        <FadeIn>
          <div className="wrap corridor">
            <div>
              <span className="eyebrow">{t.corridor.label}</span>
              <div className="corridor__big" style={{ marginTop: "1rem" }}>
                10,000 km<small>Supply Corridor</small>
              </div>
              <p>{t.corridor.text1}</p>
              <p>{t.corridor.text2}</p>
              <p>{t.corridor.text3}</p>
            </div>
            <div className="corridor__map">
              <Image src="/latin_america_transparent.png" alt={t.corridor.mapAlt} width={460} height={600} style={{ width: "100%", maxWidth: "460px", height: "auto" }} />
            </div>
          </div>
        </FadeIn>
      </section>

      {/* 03 Japan Market Consulting */}
      <section className="section section--white">
        <FadeIn>
          <div className="wrap split split--rev">
            <div className="split__img">
              <Image src="/tokyo-skyline.jpg" alt={t.consulting.imageAlt} width={800} height={600} style={{ width: "100%", height: "100%" }} />
            </div>
            <div className="split__text">
              <span className="num">{t.consulting.number}</span>
              <h2 className="h2">{t.consulting.title}</h2>
              <p className="lead">{t.consulting.text}</p>
              <a className="cta-line" href={localizedHref("/consulting", lang as Locale)}>{t.consulting.cta} &rarr;</a>
            </div>
          </div>
        </FadeIn>
      </section>
    </main>
  );
}
