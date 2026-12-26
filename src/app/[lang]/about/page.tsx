import type { Metadata } from "next";
import Image from "next/image";
import FadeIn from "@/app/components/FadeIn";
import PageHero from "@/app/components/PageHero";
import { type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  return { title: dict.metadata.about.title };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  const t = dict.about;

  return (
    <main>
      <PageHero label={t.hero.label} title={t.hero.title} subtitle={t.hero.subtitle} band="/about-plane.png" />

      {/* STORY */}
      <section className="section">
        <FadeIn>
          <div className="wrap split">
            <div className="split__img">
              <Image src="/hero-shoji.jpg" alt={t.story.imageAlt} width={800} height={600} style={{ width: "100%", height: "100%" }} />
            </div>
            <div className="split__text">
              <span className="eyebrow">{t.story.label}</span>
              <h2 className="h2" style={{ marginBottom: "1.2rem" }}>{t.story.title}</h2>
              <p className="lead">{t.story.text1}</p>
              <p className="lead" style={{ marginTop: "1.2rem" }}>{t.story.text2}</p>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* PHILOSOPHY */}
      <section className="section section--white">
        <FadeIn>
          <div className="sec-head sec-head--center">
            <span className="eyebrow">{t.philosophy.label}</span>
            <h2 className="h2">{t.philosophy.title}</h2>
          </div>
        </FadeIn>
        <FadeIn>
          <p className="lead lead--center">{t.philosophy.text}</p>
        </FadeIn>
      </section>

      {/* WHY */}
      <section className="section section--sumi">
        <FadeIn>
          <div className="sec-head sec-head--center">
            <span className="eyebrow">{t.why.label}</span>
            <h2 className="h2" style={{ color: "#fff" }}>{t.why.title}</h2>
          </div>
        </FadeIn>
        <FadeIn>
          <div className="why3">
            {t.why.items.map((item, i) => (
              <div className="why3__item" key={i}>
                <span className="why3__n">{`0${i + 1}`}</span>
                <h3 className="why3__t">{item.title}</h3>
                <p className="why3__x">{item.text}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>
    </main>
  );
}
