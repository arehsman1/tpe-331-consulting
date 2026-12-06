import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Shell } from "@/components/site/chrome";
import { EnquiryForm } from "@/components/site/forms";
import { breadcrumbSchema, pageHead, resolvePhoto } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

const TOPICS = [
  "Remote technical consultation",
  "Engine troubleshooting consultation",
  "Engine performance consultation",
  "Pre-purchase technical guidance",
  "Technical discussions with owners, operators, and maintenance providers",
  "International customer enquiries, including from Europe",
];

export const Route = createFileRoute("/remote-consultation")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Remote TPE 331 Engine Consultation" }] };
    return pageHead({
      title: loaderData.seo.remote.title,
      description: loaderData.seo.remote.description,
      path: "/remote-consultation",
      verification: loaderData.analytics,
      schemas: [
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Remote Consultation", path: "/remote-consultation" },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Remote TPE 331 engine consultation",
          description: loaderData.remote.intro,
          provider: { "@type": "ProfessionalService", name: loaderData.business.name, email: loaderData.business.email },
          areaServed: ["United States", "Europe"],
        },
      ],
    });
  },
  component: RemotePage,
});

function RemotePage() {
  const site = Route.useLoaderData();
  const photo = resolvePhoto("cockpit");
  const services = [...site.categories.map((category) => category.title), "Remote Consultation", "Other"];
  return (
    <Shell
      site={site}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Remote Consultation", path: "/remote-consultation" },
      ]}
    >
      <PageHero eyebrow="International support" title={site.remote.heading} lede={site.remote.intro} />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <img src={photo.src} alt={photo.alt} className="mb-8 aspect-[3/2] w-full object-cover" loading="lazy" />
          <h2 className="font-display text-4xl text-navy">What a remote consultation can cover</h2>
          <ul className="mt-6 space-y-3">
            {TOPICS.map((topic) => (
              <li key={topic} className="border-l-2 border-gold pl-3">
                {topic}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            TPE 331 CONSULTING is based in Sebastian, Florida. Remote consultation does not mean an office in another
            country. It means a direct technical conversation for customers whose aircraft is somewhere else.
          </p>
        </div>
        <div className="border border-line bg-paper p-6 md:p-8">
          <h2 className="font-display text-3xl text-navy">Consultation enquiry</h2>
          <p className="mt-2 mb-6 text-sm text-muted">
            Tell us the aircraft, where it is, and the question. The enquiry is stored even if email delivery is not
            available.
          </p>
          <EnquiryForm services={services} defaultService="Remote Consultation" defaultMethod="Remote" />
        </div>
      </section>
    </Shell>
  );
}
