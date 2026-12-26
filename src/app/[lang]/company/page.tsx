import type { Metadata } from "next";
import Image from "next/image";
import FadeIn from "@/app/components/FadeIn";
import PageHero from "@/app/components/PageHero";
import { type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  return { title: dict.metadata.company.title };
}

export default async function CompanyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  const t = dict.company;
  const mapQuery = encodeURIComponent("東京都港区六本木5-17-6 オークヒルアパートメンツ");

  return (
    <main>
      <section className="phero">
        <div className="phero__inner fade-in fade-in--visible">
          <p className="eyebrow phero__label">{t.hero.label}</p>
          <h1 className="phero__title">{t.hero.title}</h1>
          <p className="phero__sub">{t.hero.subtitle}</p>
        </div>
        <div className="phero__band" style={{ maxWidth: "640px", aspectRatio: "1994 / 789", height: "auto", marginTop: "0.4rem" }}>
          <Image src="/residential.png" alt="" width={640} height={253} sizes="(max-width:640px) 100vw, 640px" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </section>

      {/* INFO TABLE */}
      <section className="section">
        <FadeIn>
          <div className="infotable">
            <div className="inforow">
              <div className="inforow__label">{t.companyName.label}</div>
              <div className="inforow__value">{t.companyName.value}</div>
            </div>
            <div className="inforow">
              <div className="inforow__label">{t.headOffice.label}</div>
              <div className="inforow__value">{t.headOffice.value}</div>
            </div>
            <div className="inforow">
              <div className="inforow__label">{t.established.label}</div>
              <div className="inforow__value">{t.established.value}</div>
            </div>
            <div className="inforow">
              <div className="inforow__label">{t.businessLines.label}</div>
              <div className="inforow__value">{t.businessLines.value}</div>
            </div>
            <div className="inforow">
              <div className="inforow__label">{t.access.label}</div>
              <div className="inforow__value" style={{ whiteSpace: "normal" }}>
                <div className="company-map">
                  <iframe
                    title={`Map — ${t.companyName.label}`}
                    src={`https://maps.google.com/maps?q=${mapQuery}&z=17&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="station-list">
                  {t.access.stations.map((station, i) => (
                    <div className="station" key={i}>
                      <span>
                        {station.name}
                        <small>{station.lines}</small>
                      </span>
                      <b>{station.time}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </main>
  );
}
