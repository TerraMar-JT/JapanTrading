import type { Metadata } from "next";
import FadeIn from "@/app/components/FadeIn";
import PageHero from "@/app/components/PageHero";
import ContactForm from "./ContactForm";
import { type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  return { title: dict.metadata.contact.title };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  const t = dict.contact;

  return (
    <main>
      <PageHero label={t.hero.label} title={t.hero.title} subtitle={t.hero.subtitle} />

      <section className="section">
        <FadeIn>
          <p className="contact-intro">{t.intro}</p>
        </FadeIn>

        <FadeIn>
          <ContactForm form={t.form} />
        </FadeIn>

        <FadeIn>
          <div className="contact-info">
            <div>
              <h4>{t.office.label}</h4>
              <p>{t.office.value}</p>
            </div>
          </div>
        </FadeIn>
      </section>
    </main>
  );
}
