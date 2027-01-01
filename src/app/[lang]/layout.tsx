import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import HtmlLang from "@/app/components/HtmlLang";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  return {
    title: {
      default: dict.metadata.home.title,
      template: `%s | Japan Trading Co., Ltd.`,
    },
    description: dict.metadata.home.description,
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);

  return (
    <>
      {/* Marketing fonts live here (not in the root layout) so the Client Portal
          loads no external fonts and paints faster. */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500&family=Noto+Serif+JP:wght@200;300;400;500&family=Playfair+Display:wght@400;500;600&family=Shippori+Mincho:wght@400;500&display=swap"
        rel="stylesheet"
      />
      <HtmlLang lang={lang} />
      <Header lang={lang as Locale} nav={dict.nav} />
      {children}
      <Footer lang={lang as Locale} dict={dict.footer} nav={dict.nav} />
    </>
  );
}
