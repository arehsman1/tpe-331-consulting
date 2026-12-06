import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, PageHero, Shell } from "@/components/site/chrome";
import { COMPLIANCE_NOTE, CREDENTIALS, breadcrumbSchema, organizationSchema, pageHead, resolvePhoto } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/about-us")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "About TPE 331 Consulting" }] };
    return pageHead({
      title: loaderData.seo.about.title,
      description: loaderData.seo.about.description,
      path: "/about-us",
      verification: loaderData.analytics,
      schemas: [
        organizationSchema(loaderData.business),
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about-us" },
        ]),
      ],
    });
  },
  component: AboutPage,
});

function AboutPage() {
  const site = Route.useLoaderData();
  const photo = resolvePhoto(site.about.image, "inspection");
  const paragraphs = site.about.body.split(/\n\n+/).filter(Boolean);
  return (
    <Shell site={site} crumbs={[{ name: "Home", path: "/" }, { name: "About Us", path: "/about-us" }]}>
      <PageHero eyebrow={site.business.location} title={site.about.heading} lede={site.business.tagline} />
      <section className="mx-auto grid max-w-7xl items-start gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        <div className="space-y-5 text-lg">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
          <p className="text-sm leading-relaxed text-muted">{COMPLIANCE_NOTE}</p>
          <Link to="/tpe-331-expertise" className="btn btn-navy">
            TPE 331 Expertise
          </Link>
        </div>
        <img src={photo.src} alt={photo.alt} className="w-full object-cover" loading="lazy" />
      </section>
      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
          <p className="eyebrow">Experience and credentials</p>
          <h2 className="mt-3 max-w-3xl font-display text-4xl text-navy md:text-5xl">
            The background behind the consultation.
          </h2>
          <div className="mt-10 grid gap-px bg-line md:grid-cols-2">
            {CREDENTIALS.map((item) => (
              <article key={item.title} className="bg-paper p-6">
                <h3 className="font-display text-3xl text-navy">{item.title}</h3>
                <p className="mt-3 text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <CtaBand email={site.business.email} />
    </Shell>
  );
}
