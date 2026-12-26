import Image from "next/image";

export default function PageHero({
  title,
  subtitle,
  label,
  band,
}: {
  title: string;
  subtitle?: string;
  label?: string;
  band?: string;
}) {
  return (
    <section className="phero">
      <div className="phero__inner fade-in fade-in--visible">
        {label && <p className="eyebrow phero__label">{label}</p>}
        <h1 className="phero__title">{title}</h1>
        {subtitle && <p className="phero__sub">{subtitle}</p>}
      </div>
      {band && (
        <div className="phero__band">
          <Image src={band} alt="" width={1180} height={393} sizes="100vw" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}
    </section>
  );
}
