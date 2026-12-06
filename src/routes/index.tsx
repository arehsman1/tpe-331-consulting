import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, Shell, Stars } from "@/components/site/chrome";
import {
  HIGHLIGHTS,
  organizationSchema,
  pageHead,
  resolvePhoto,
} from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    const seo = loaderData?.seo.home;
    const business = loaderData?.business;
    if (!seo || !business) return { meta: [{ title: "TPE 331 Consulting" }] };
    return pageHead({
      title: seo.title,
      description: seo.description,
      path: "/",
      verification: loaderData.analytics,
      schemas: [
        organizationSchema(business),
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: business.title,
          url: "https://www.tpe331consulting.com",
          description: seo.description,
          publisher: { "@type": "Organization", name: business.name, email: business.email },
        },
      ],
    });
  },
  component: HomePage,
});

function HomePage() {
  const site = Route.useLoaderData();
  const hero = resolvePhoto(site.home.heroImage, "hero");
  const featured = site.reviews.filter((review) => review.featured).slice(0, 3);
  const shown = featured.length > 0 ? featured : [];

  return (
    <Shell site={site}>
      <section className="relative min-h-[70vh] bg-navy text-ivory">
        <img
          src={hero.src}
          alt={hero.alt}
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="hero-shade absolute inset-0" />
        <div className="relative mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-end px-5 py-16 md:py-24">
          <p className="text-xs font-semibold tracking-widest text-gold uppercase">{site.business.tagline}</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl text-ivory md:text-7xl">{site.home.heading}</h1>
          <p className="mt-5 max-w-3xl font-display text-2xl text-ivory md:text-4xl">{site.home.headline}</p>
          <p className="mt-5 max-w-2xl text-silver">{site.home.supporting}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/services" className="btn btn-gold">
              Explore Our Services
            </Link>
            <Link to="/about-us" className="btn btn-ghost">
              About Our Expertise
            </Link>
            <Link to="/contact-us" className="btn btn-ghost">
              Request a Consultation
            </Link>
            <Link to="/contact-us" className="btn btn-ghost">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Experience highlights" className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="border-b border-line px-5 py-6 xl:border-r xl:border-b-0">
              <p className="font-display text-3xl text-navy">{item.figure}</p>
              <p className="mt-2 text-sm leading-snug text-muted">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="eyebrow">The practice</p>
          <h2 className="mt-3 font-display text-4xl text-navy md:text-5xl">Technical support for one engine family.</h2>
          <p className="mt-5 text-muted">
            TPE 331 CONSULTING works with aircraft owners, operators, and prospective buyers who need a specialist
            view of the TPE 331 turboprop. The work covers troubleshooting, performance, inspections, and
            pre-purchase technical consultation, from Sebastian, Florida, and by remote discussion for customers
            farther away, including in Europe.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/tpe-331-expertise" className="btn btn-navy">
              TPE 331 Expertise
            </Link>
            <Link to="/about-us" className="btn btn-line">
              About Us
            </Link>
          </div>
        </div>
        <img
          src={resolvePhoto("engine").src}
          alt={resolvePhoto("engine").alt}
          className="h-full max-h-[520px] w-full object-cover"
          loading="lazy"
        />
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Services</p>
              <h2 className="mt-3 font-display text-4xl text-navy">Featured consulting services</h2>
            </div>
            <Link to="/services" className="text-sm font-semibold tracking-wide text-navy uppercase">
              All services
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {site.categories.map((category, index) => {
              const photo = resolvePhoto(category.imageKey);
              return (
                <article key={category.id} className="flex flex-col border border-line bg-ivory">
                  <img src={photo.src} alt={photo.alt} className="aspect-[3/2] w-full object-cover" loading="lazy" />
                  <div className="flex flex-1 flex-col px-5 py-6">
                    <p className="font-display text-2xl text-gold-deep">{String(index + 1).padStart(2, "0")}</p>
                    <h3 className="mt-2 font-display text-3xl text-navy">{category.title}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{category.description}</p>
                    <Link
                      to="/contact-us"
                      search={{ service: category.title }}
                      className="btn btn-line mt-6"
                    >
                      Request Service
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 md:grid-cols-2 md:py-24">
        <article className="border border-line bg-paper p-8">
          <p className="eyebrow">On-site</p>
          <h2 className="mt-3 font-display text-4xl text-navy">{site.onsite.heading}</h2>
          <p className="mt-4 text-muted">{site.onsite.intro}</p>
          <p className="mt-4 text-sm text-muted">
            Travel, accommodation, and other applicable expenses are the responsibility of the customer and are agreed
            before travel is arranged.
          </p>
          <Link to="/on-site-services" className="btn btn-navy mt-6">
            On-Site Services
          </Link>
        </article>
        <article className="border border-line bg-navy p-8 text-ivory">
          <p className="text-xs font-semibold tracking-widest text-gold uppercase">Remote</p>
          <h2 className="mt-3 font-display text-4xl">{site.remote.heading}</h2>
          <p className="mt-4 text-silver">{site.remote.intro}</p>
          <Link to="/remote-consultation" className="btn btn-gold mt-6">
            Remote Consultation
          </Link>
        </article>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
          <p className="eyebrow">Customer reviews</p>
          <h2 className="mt-3 font-display text-4xl text-navy">Approved experiences</h2>
          {shown.length === 0 ? (
            <p className="mt-6 max-w-2xl text-muted">
              No customer reviews have been approved for publication yet. Submitted reviews stay private until staff
              approve them.
            </p>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {shown.map((review) => (
                <article key={review.id} className="border border-line bg-ivory p-6">
                  <Stars value={review.rating} />
                  <p className="mt-4 text-sm leading-relaxed">{review.body}</p>
                  <p className="mt-4 text-sm font-semibold text-navy">{review.customerName}</p>
                  <p className="text-xs text-muted">
                    {[review.companyName, review.aircraftType, review.serviceReceived].filter(Boolean).join(" · ")}
                  </p>
                </article>
              ))}
            </div>
          )}
          <Link to="/customer-reviews" className="btn btn-line mt-8">
            Customer Reviews
          </Link>
        </div>
      </section>
      <CtaBand email={site.business.email} />
    </Shell>
  );
}
