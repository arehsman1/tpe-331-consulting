import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, PageHero, Shell } from "@/components/site/chrome";
import { COMPLIANCE_NOTE, breadcrumbSchema, pageHead, resolvePhoto } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

const POINTS = [
  {
    title: "Engine specialization",
    text: "The practice is built around the TPE 331 turboprop, not a general catalogue of powerplants. Questions are taken in that context: the engine, the installation, and the aircraft around it.",
  },
  {
    title: "Troubleshooting knowledge",
    text: "Starting faults, ground runs, and in-flight symptoms are discussed from hands-on TPE 331 experience, so the owner or operator can see what the engine is actually doing.",
  },
  {
    title: "Engine performance",
    text: "Performance conversations cover how the engine is set and how it is being operated, including the adjustments and limits that show up in day-to-day flying.",
  },
  {
    title: "Aircraft-related technical support",
    text: "Rigging and airframe questions are included when they affect an aircraft equipped with TPE 331 engines. The engine is not treated as a part that sits apart from the aeroplane.",
  },
  {
    title: "Pre-purchase consultation",
    text: "Prospective buyers can ask for a technical assessment of engine condition and performance before they commit. That is guidance for a decision, not a return-to-service approval.",
  },
  {
    title: "Technical guidance",
    text: "The useful outcome is a clear recommendation the customer can take to their crew, their maintenance provider, or their own next inspection, within the rules that apply.",
  },
];

export const Route = createFileRoute("/tpe-331-expertise")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "TPE 331 Engine Expertise" }] };
    return pageHead({
      title: loaderData.seo.expertise.title,
      description: loaderData.seo.expertise.description,
      path: "/tpe-331-expertise",
      verification: loaderData.analytics,
      schemas: [
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "TPE 331 Expertise", path: "/tpe-331-expertise" },
        ]),
      ],
    });
  },
  component: ExpertisePage,
});

function ExpertisePage() {
  const site = Route.useLoaderData();
  const photos = ["engine", "inspection", "cockpit", "flight"].map((key) => resolvePhoto(key));
  return (
    <Shell
      site={site}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "TPE 331 Expertise", path: "/tpe-331-expertise" },
      ]}
    >
      <PageHero eyebrow="Specialization" title={site.expertise.heading} lede={site.expertise.intro} />
      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-2 md:py-24">
        {photos.map((photo) => (
          <img key={photo.src} src={photo.src} alt={photo.alt} className="aspect-[3/2] w-full object-cover" loading="lazy" />
        ))}
      </section>
      <section className="border-t border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          {POINTS.map((point) => (
            <article key={point.title}>
              <h2 className="font-display text-3xl text-navy">{point.title}</h2>
              <p className="mt-3 text-muted">{point.text}</p>
            </article>
          ))}
        </div>
        <div className="mx-auto max-w-7xl px-5 pb-16">
          <p className="max-w-3xl text-sm leading-relaxed text-muted">{COMPLIANCE_NOTE}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/services" className="btn btn-navy">
              View services
            </Link>
            <Link to="/contact-us" className="btn btn-line">
              Request a Consultation
            </Link>
          </div>
        </div>
      </section>
      <CtaBand email={site.business.email} />
    </Shell>
  );
}
