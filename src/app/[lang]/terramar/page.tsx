import type { Metadata } from "next";
import Image from "next/image";
import FadeIn from "@/app/components/FadeIn";
import PageHero from "@/app/components/PageHero";
import { localizedHref, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  return { title: dict.metadata.terramar.title };
}

export default async function TerraMarPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  const t = dict.terramar;
  const c = dict.home.contact;

  return (
    <main>
      <PageHero label={t.hero.label} title={t.hero.title} subtitle={t.hero.subtitle} band="/terramar-band.png" />

      {/* INTRO — Terra & Mar */}
      <section className="section">
        <FadeIn>
          <div className="wrap split">
            <div className="split__img split__img--top">
              <Image src="/terramar-1.png" alt={t.intro.imageAlt} width={800} height={600} style={{ width: "100%", height: "100%" }} />
            </div>
            <div className="split__text">
              <span className="badge">{t.intro.badge}</span>
              <h2 className="h2">{t.intro.title}</h2>
              <p className="lead" style={{ marginTop: "1.2rem" }}>{t.intro.text1}</p>
              <p className="lead" style={{ marginTop: "1.2rem" }}>{t.intro.text2}</p>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* BEYOND THE CATALOGUE */}
      <section className="section section--white">
        <FadeIn>
          <div className="sec-head sec-head--center">
            <span className="eyebrow">{t.features.label}</span>
            <h2 className="h2">{t.features.title}</h2>
          </div>
        </FadeIn>
        <FadeIn>
          <div className="feature-grid">
            {t.features.items.map((item, i) => (
              <div className="feature-card" key={i}>
                <span className="feature-card__num">{item.number}</span>
                <h3 className="feature-card__title">{item.title}</h3>
                <p className="feature-card__text">{item.text}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* SCOPE */}
      <section className="section">
        <FadeIn>
          <div className="wrap split split--rev">
            <div className="split__img split__img--shot">
              <Image src="/terramar-2.png" alt={t.scope.title} width={800} height={600} style={{ width: "100%", height: "auto" }} />
            </div>
            <div className="split__text">
              <span className="eyebrow">{t.scope.label}</span>
              <h2 className="h2" style={{ marginBottom: "1.2rem" }}>{t.scope.title}</h2>
              <p className="lead">{t.scope.text}</p>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* CTA */}
      <section className="cta-band cta-band--sumi">
        <FadeIn>
          <span className="eyebrow eyebrow--center">{dict.contact.hero.label}</span>
          <h2 className="h2">{c.title}</h2>
          <p>{c.text}</p>
          <a className="btn btn--gold" href={localizedHref("/contact", lang as Locale)}>{c.cta}</a>
        </FadeIn>
      </section>
    </main>
  );
}
