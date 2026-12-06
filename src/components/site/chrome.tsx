import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Star, X } from "lucide-react";
import { COMPLIANCE_NOTE, NAV, telHref, type Business, type Crumb } from "@/lib/content";
import type { AnalyticsSettings, PublicSite } from "@/lib/site.functions";

export function Shell({
  site,
  crumbs,
  children,
}: {
  site: PublicSite;
  crumbs?: Crumb[];
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Header business={site.business} />
      {crumbs && crumbs.length > 0 ? <Breadcrumbs crumbs={crumbs} /> : null}
      <main id="main">{children}</main>
      <Footer site={site} />
      <Analytics analytics={site.analytics} />
    </div>
  );
}

function Header({ business }: { business: Business }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-ivory">
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-2 text-xs tracking-wide text-silver">
          <span>{business.location}</span>
          <span className="flex flex-wrap gap-x-4">
            <a className="hover:text-gold" href={`mailto:${business.email}`}>
              {business.email}
            </a>
            <a className="hover:text-gold" href={telHref(business.phone)}>
              {business.phone}
            </a>
          </span>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/" className="min-w-0 text-ivory no-underline" onClick={() => setOpen(false)}>
          <span className="block font-display text-2xl leading-none tracking-tight">{business.name}</span>
          <span className="mt-1 block text-xs font-semibold tracking-widest text-gold uppercase">
            {business.title}
          </span>
        </Link>
        <nav className="hidden items-center gap-4 xl:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-xs font-semibold tracking-wide text-silver uppercase no-underline hover:text-ivory"
              activeProps={{ className: "text-xs font-semibold tracking-wide text-gold uppercase no-underline" }}
            >
              {item.label}
            </Link>
          ))}
          <Link to="/contact-us" className="btn btn-gold ml-2">
            Request Consultation
          </Link>
        </nav>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center border border-white/20 xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="border-t border-white/10 px-5 py-4 xl:hidden" aria-label="Mobile">
          <div className="flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="border-b border-white/10 py-3 text-sm font-semibold tracking-wide text-ivory uppercase no-underline"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link to="/contact-us" className="btn btn-gold mt-4" onClick={() => setOpen(false)}>
              Request Consultation
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-line bg-paper">
      <ol className="mx-auto flex max-w-7xl flex-wrap gap-2 px-5 py-3 text-sm text-muted">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-2">
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {last ? (
                <span className="text-navy">{crumb.name}</span>
              ) : (
                <a href={crumb.path} className="text-muted no-underline hover:text-navy">
                  {crumb.name}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <section className="border-b border-line bg-navy text-ivory">
      <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <p className="text-xs font-semibold tracking-widest text-gold uppercase">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl text-ivory md:text-6xl">{title}</h1>
        {lede ? <p className="mt-5 max-w-2xl text-lg text-silver">{lede}</p> : null}
      </div>
    </section>
  );
}

export function CtaBand({ email }: { email: string }) {
  return (
    <section className="bg-navy text-ivory">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 py-16 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-gold uppercase">Request a consultation</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl">Talk through the engine, the aircraft, and the next step.</h2>
          <p className="mt-4 text-silver">
            Owners, operators, and prospective buyers can write or call. Enquiries are kept on file for{" "}
            <a className="text-gold" href={`mailto:${email}`}>
              {email}
            </a>
            .
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/contact-us" className="btn btn-gold">
            Request Consultation
          </Link>
          <Link to="/services" className="btn btn-ghost">
            Explore Services
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer({ site }: { site: PublicSite }) {
  const { business } = site;
  const socials = [
    ["LinkedIn", business.socials.linkedin],
    ["Facebook", business.socials.facebook],
    ["Instagram", business.socials.instagram],
    ["X", business.socials.x],
  ].filter((entry) => entry[1]);
  return (
    <footer className="bg-navy-deep text-silver">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-3xl text-ivory">{business.name}</p>
          <p className="mt-2 text-xs font-semibold tracking-widest text-gold uppercase">{business.tagline}</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed">
            Specialized technical consultation for TPE 331 turboprop engines and the aircraft equipped with them.
            Based in {business.location}. Remote enquiries are welcome.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-widest text-ivory uppercase">Visit</p>
          <ul className="mt-4 space-y-2 text-sm">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-silver no-underline hover:text-ivory">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-widest text-ivory uppercase">Contact</p>
          <p className="mt-4 text-sm">{business.location}</p>
          <p className="mt-2 text-sm">
            <a className="text-silver hover:text-gold" href={`mailto:${business.email}`}>
              {business.email}
            </a>
          </p>
          <p className="mt-2 text-sm">
            <a className="text-silver hover:text-gold" href={telHref(business.phone)}>
              {business.phone}
            </a>
          </p>
          {socials.length > 0 ? (
            <ul className="mt-4 space-y-1 text-sm">
              {socials.map(([label, href]) => (
                <li key={label}>
                  <a className="text-silver hover:text-gold" href={href} rel="noreferrer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs leading-relaxed md:flex-row md:items-start md:justify-between">
          <p className="max-w-3xl">{COMPLIANCE_NOTE}</p>
          <p className="flex shrink-0 gap-4">
            <Link to="/privacy-policy" className="text-silver no-underline hover:text-ivory">
              Privacy
            </Link>
            <Link to="/terms-and-conditions" className="text-silver no-underline hover:text-ivory">
              Terms
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function Analytics({ analytics }: { analytics: AnalyticsSettings }) {
  const id = analytics.ga4;
  const valid = /^G-[A-Z0-9]+$/.test(id);
  const [choice, setChoice] = useState<"yes" | "no" | "ask" | "off">("off");

  useEffect(() => {
    if (!valid) return;
    const stored = window.localStorage.getItem("tpe-analytics");
    if (stored === "yes" || stored === "no") setChoice(stored);
    else setChoice("ask");
  }, [valid]);

  useEffect(() => {
    if (choice !== "yes" || !valid) return;
    if (document.getElementById("ga4-src")) return;
    const script = document.createElement("script");
    script.id = "ga4-src";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    const inline = document.createElement("script");
    inline.id = "ga4-config";
    inline.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`;
    document.head.appendChild(inline);
  }, [choice, id, valid]);

  if (choice !== "ask") return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper px-5 py-4 text-sm text-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p>
          Optional analytics cookies stay off until you allow them. The site works either way. See the{" "}
          <Link to="/privacy-policy" className="text-navy">
            privacy policy
          </Link>
          .
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              window.localStorage.setItem("tpe-analytics", "no");
              setChoice("no");
            }}
          >
            Decline
          </button>
          <button
            type="button"
            className="btn btn-navy"
            onClick={() => {
              window.localStorage.setItem("tpe-analytics", "yes");
              setChoice("yes");
            }}
          >
            Allow
          </button>
        </div>
      </div>
    </div>
  );
}

export function Stars({ value }: { value: number }) {
  return (
    <p className="flex gap-1 text-gold" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={16} fill={index < value ? "currentColor" : "none"} aria-hidden="true" />
      ))}
    </p>
  );
}
