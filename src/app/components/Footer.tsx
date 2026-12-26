import Link from "next/link";
import { localizedHref, type Locale } from "@/i18n/config";

type NavDict = {
  readonly about: string;
  readonly business: string;
  readonly terramar: string;
  readonly consulting: string;
  readonly company: string;
  readonly contact: string;
};

type FooterDict = {
  readonly logo: string;
  readonly copyright: string;
  readonly tagline: string;
};

export default function Footer({
  lang,
  dict,
  nav,
}: {
  lang: Locale;
  dict: FooterDict;
  nav: NavDict;
}) {
  const href = (p: string) => localizedHref(p, lang);
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand">
          <b>
            {dict.logo}
            <i className="dot" />
          </b>
          <span className="brand-sub">Tokyo · Latin America</span>
          <p>{dict.tagline}</p>
        </div>
        <div className="footer__cols">
          <div className="footer__col">
            <h4>Company</h4>
            <Link href={href("/about")}>{nav.about}</Link>
            <Link href={href("/company")}>{nav.company}</Link>
            <Link href={href("/contact")}>{nav.contact}</Link>
          </div>
          <div className="footer__col">
            <h4>Business</h4>
            <Link href={href("/business")}>{nav.business}</Link>
            <Link href={href("/terramar")}>{nav.terramar}</Link>
            <Link href={href("/consulting")}>{nav.consulting}</Link>
          </div>
          <div className="footer__col">
            <h4>Office</h4>
            <a href="#">
              Oak Hill 2F<br />5-17-6 Roppongi<br />Minato-ku, Tokyo
            </a>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <span>{dict.copyright}</span>
        <span>EN / 日本語 / ES</span>
      </div>
    </footer>
  );
}
