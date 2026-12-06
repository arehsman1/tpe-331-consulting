import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, PageHero, Shell } from "@/components/site/chrome";
import { COMPLIANCE_NOTE, breadcrumbSchema, pageHead, resolvePhoto } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/services")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "TPE 331 Engine Consulting Services" }] };
    return pageHead({
      title: loaderData.seo.services.title,
      description: loaderData.seo.services.description,
      path: "/services",
      verification: loaderData.analytics,
      schemas: [
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]),
        ...loaderData.categories.map((category) => ({
          "@context": "https://schema.org",
          "@type": "Service",
          name: category.title,
          description: category.description,
          serviceType: "TPE 331 engine technical consultation",
          provider: {
            "@type": "ProfessionalService",
            name: loaderData.business.name,
            email: loaderData.business.email,
            telephone: loaderData.business.phone,
          },
          areaServed: "United States",
        })),
      ],
    });
  },
  component: ServicesPage,
});

function ServicesPage() {
  const site = Route.useLoaderData();
  return (
    <Shell site={site} crumbs={[{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]}>
      <PageHero
        eyebrow="Our services"
        title="TPE 331 engine consulting services"
        lede="Troubleshooting, performance, rigging, flight-operations guidance, inspections, and pre-purchase technical consultation for TPE 331 engines and the aircraft they power."
      />
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-20">
        <div className="grid gap-16">
          {site.categories.map((category) => {
            const photo = resolvePhoto(category.imageKey);
            return (
              <article key={category.id} id={`service-${category.id}`} className="grid items-center gap-8 border-b border-line pb-16 md:grid-cols-2">
                <img src={photo.src} alt={photo.alt} className="aspect-[3/2] w-full object-cover" loading="lazy" />
                <div>
                  <h2 className="font-display text-4xl text-navy">{category.title}</h2>
                  <p className="mt-4 text-muted">{category.description}</p>
                  <ul className="mt-6 space-y-2">
                    {category.items.map((item) => (
                      <li key={item.id} className="border-l-2 border-gold pl-3 text-navy">
                        {item.name}
                      </li>
                    ))}
                  </ul>
                  <Link to="/contact-us" search={{ service: category.title }} className="btn btn-navy mt-8">
                    Request Service
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted">{COMPLIANCE_NOTE}</p>
        <p className="mt-4 text-sm">
          <Link to="/on-site-services" className="text-navy">
            On-site services
          </Link>
          {" · "}
          <Link to="/remote-consultation" className="text-navy">
            Remote consultation
          </Link>
          {" · "}
          <Link to="/tpe-331-expertise" className="text-navy">
            TPE 331 expertise
          </Link>
        </p>
      </div>
      <CtaBand email={site.business.email} />
    </Shell>
  );
}
