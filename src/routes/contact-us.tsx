import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Shell } from "@/components/site/chrome";
import { EnquiryForm } from "@/components/site/forms";
import { METHODS, breadcrumbSchema, organizationSchema, pageHead, telHref } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/contact-us")({
  validateSearch: (search: Record<string, unknown>): { service?: string; method?: string } => ({
    service: typeof search.service === "string" && search.service ? search.service.slice(0, 160) : undefined,
    method:
      typeof search.method === "string" && (METHODS as readonly string[]).includes(search.method)
        ? search.method
        : undefined,
  }),
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Contact TPE 331 Consulting" }] };
    return pageHead({
      title: loaderData.seo.contact.title,
      description: loaderData.seo.contact.description,
      path: "/contact-us",
      verification: loaderData.analytics,
      schemas: [
        organizationSchema(loaderData.business),
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact-us" },
        ]),
      ],
    });
  },
  component: ContactPage,
});

function ContactPage() {
  const site = Route.useLoaderData();
  const search = Route.useSearch();
  const { business } = site;
  const services = [
    ...site.categories.map((category) => category.title),
    "On-Site Technical Services",
    "Remote Consultation",
    "Other",
  ];
  return (
    <Shell site={site} crumbs={[{ name: "Home", path: "/" }, { name: "Contact", path: "/contact-us" }]}>
      <PageHero eyebrow="Sebastian, Florida" title="Contact TPE 331 CONSULTING" lede={business.tagline} />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-24">
        <div>
          <h2 className="font-display text-4xl text-navy">{business.name}</h2>
          <p className="mt-4">{business.location}</p>
          <p className="mt-3">
            <a className="text-navy" href={`mailto:${business.email}`}>
              {business.email}
            </a>
          </p>
          <p className="mt-2">
            <a className="text-navy" href={telHref(business.phone)}>
              {business.phone}
            </a>
          </p>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            Use the form for a consultation request. Required details are checked before anything is saved. The
            database record is kept even if an email notification cannot be delivered.
          </p>
        </div>
        <div className="border border-line bg-paper p-6 md:p-8">
          <EnquiryForm services={services} defaultService={search.service ?? ""} defaultMethod={search.method ?? ""} />
        </div>
      </section>
    </Shell>
  );
}
