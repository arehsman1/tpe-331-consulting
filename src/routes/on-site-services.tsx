import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, PageHero, Shell } from "@/components/site/chrome";
import { COMPLIANCE_NOTE, breadcrumbSchema, pageHead, resolvePhoto } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/on-site-services")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "On-Site TPE 331 Engine Technical Consulting" }] };
    return pageHead({
      title: loaderData.seo.onsite.title,
      description: loaderData.seo.onsite.description,
      path: "/on-site-services",
      verification: loaderData.analytics,
      schemas: [
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "On-Site Services", path: "/on-site-services" },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "On-site TPE 331 technical services",
          description: loaderData.onsite.intro,
          areaServed: "United States",
          provider: { "@type": "ProfessionalService", name: loaderData.business.name },
        },
      ],
    });
  },
  component: OnSitePage,
});

function OnSitePage() {
  const site = Route.useLoaderData();
  const photo = resolvePhoto("hangar");
  return (
    <Shell
      site={site}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "On-Site Services", path: "/on-site-services" },
      ]}
    >
      <PageHero
        eyebrow="United States"
        title={site.onsite.heading}
        lede="Consultation, inspections, troubleshooting, and maintenance support where the aircraft is."
      />
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h2 className="font-display text-4xl text-navy">Travel to the aircraft</h2>
          <p className="mt-4 text-lg">{site.onsite.intro}</p>
          <p className="mt-4 text-muted">
            On-site work can include troubleshooting, an engine inspection, a pre-purchase look, or technical support
            while maintenance is being planned. What is actually performed still depends on authorization and the
            maintenance rules that apply to that aircraft.
          </p>
          <div className="mt-8 border border-line bg-ivory p-6">
            <h3 className="font-display text-3xl text-navy">Travel policy</h3>
            <p className="mt-3">Travel, accommodation and other applicable expenses are the responsibility of the customer.</p>
            <p className="mt-3">
              All applicable expenses must be discussed and agreed upon before travel arrangements are made.
            </p>
          </div>
          <Link to="/contact-us" search={{ service: "On-Site Technical Services", method: "On-site" }} className="btn btn-navy mt-8">
            Request On-Site Service
          </Link>
        </div>
        <img src={photo.src} alt={photo.alt} className="w-full object-cover" loading="lazy" />
      </section>
      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-3xl px-5 py-14">
          <p className="text-sm leading-relaxed text-muted">{COMPLIANCE_NOTE}</p>
          <p className="mt-4 text-sm">
            Customers outside the United States can use{" "}
            <Link to="/remote-consultation" className="text-navy">
              remote consultation
            </Link>{" "}
            without a claim of a local office.
          </p>
        </div>
      </section>
      <CtaBand email={site.business.email} />
    </Shell>
  );
}
