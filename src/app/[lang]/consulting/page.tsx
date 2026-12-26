import type { Metadata } from "next";
import Image from "next/image";
import FadeIn from "@/app/components/FadeIn";
import PageHero from "@/app/components/PageHero";
import { localizedHref, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  return { title: dict.metadata.consulting.title };
}

export default async function ConsultingPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  const t = dict.consulting;

  return (
    <main>
      <PageHero label={t.hero.label} title={t.hero.title} subtitle={t.hero.subtitle} band="/ginza-wako.png" />

      {/* INTRO */}
      <section className="section">
        <FadeIn>
          <div className="wrap split">
            <div className="split__img">
              <Image src="/tokyo-skyline.jpg" alt={t.intro.imageAlt} width={800} height={600} style={{ width: "100%", height: "100%" }} />
            </div>
            <div className="split__text">
              <span className="eyebrow">{t.hero.label}</span>
              <h2 className="h2" style={{ marginBottom: "1.2rem" }}>{t.hero.title}</h2>
              <p className="lead">{t.intro.text}</p>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* HOW WE SUPPORT YOU */}
      <section className="section section--white">
        <FadeIn>
          <div className="sec-head sec-head--center">
            <span className="eyebrow">{t.services.label}</span>
            <h2 className="h2">{t.services.title}</h2>
          </div>
        </FadeIn>
        <FadeIn>
          <div className="services-grid">
            {t.services.items.map((item, i) => (
              <div className="service" key={i}>
                <span className="service__num">{`0${i + 1}`}</span>
                <h3 className="service__title">{item.title}</h3>
                <p className="service__text">{item.text}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* CTA */}
      <section className="cta-band cta-band--sumi">
        <FadeIn>
          <span className="eyebrow eyebrow--center">{t.cta.title}</span>
          <h2 className="h2">{t.cta.text}</h2>
          <a className="btn btn--gold" href={localizedHref("/contact", lang as Locale)}>{t.cta.button}</a>
        </FadeIn>
      </section>
    </main>
  );
}
