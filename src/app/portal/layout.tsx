import "./portal.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Client Portal | Japan Trading",
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt">
      <header className="pt-header">
        <div className="pt-wrap pt-nav">
          <Link href="/portal" className="pt-brand">
            <b>
              Japan&nbsp;Trading<i className="dot" />
            </b>
            <small>│ CLIENT PORTAL</small>
          </Link>
          <Link href="/portal" className="pt-btn">⌂ Home</Link>
        </div>
      </header>
      {children}
      <div className="pt-foot">Japan Trading Co., Ltd.</div>
    </div>
  );
}
