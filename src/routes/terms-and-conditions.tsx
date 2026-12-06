import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Shell } from "@/components/site/chrome";
import { COMPLIANCE_NOTE, breadcrumbSchema, pageHead } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/terms-and-conditions")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Terms and Conditions | TPE 331 Consulting" }] };
    return pageHead({
      title: loaderData.seo.terms.title,
      description: loaderData.seo.terms.description,
      path: "/terms-and-conditions",
      verification: loaderData.analytics,
      schemas: [
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Terms and Conditions", path: "/terms-and-conditions" },
        ]),
      ],
    });
  },
  component: TermsPage,
});

function TermsPage() {
  const site = Route.useLoaderData();
  const { business } = site;
  return (
    <Shell
      site={site}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Terms and Conditions", path: "/terms-and-conditions" },
      ]}
    >
      <PageHero eyebrow="Terms" title="Terms and conditions" lede="The scope of this website and of a technical consultation." />
      <article className="mx-auto max-w-3xl space-y-5 px-5 py-16 text-lg">
        <p>
          This website is operated by {business.name}, {business.location}. Using the site or sending an enquiry means
          you have read these terms. Questions can be sent to{" "}
          <a className="text-navy" href={`mailto:${business.email}`}>
            {business.email}
          </a>
          .
        </p>
        <h2 className="font-display text-3xl text-navy">Consultation</h2>
        <p>
          Information on this website and advice given in a consultation are technical guidance for aircraft owners,
          operators, and prospective buyers. They are not a quote, a contract for a specific result, or an approval
          for an aircraft to return to service.
        </p>
        <p>{COMPLIANCE_NOTE}</p>
        <h2 className="font-display text-3xl text-navy">On-site travel</h2>
        <p>Travel, accommodation and other applicable expenses are the responsibility of the customer.</p>
        <p>All applicable expenses must be discussed and agreed upon before travel arrangements are made.</p>
        <h2 className="font-display text-3xl text-navy">No extra locations</h2>
        <p>
          The business is based in Sebastian, Florida, USA. Remote consultation is offered to customers elsewhere,
          including in Europe. That does not create an office or a place of business in those countries.
        </p>
        <h2 className="font-display text-3xl text-navy">Website content</h2>
        <p>
          Service descriptions can be updated by staff. Customer reviews appear only after approval. Do not rely on
          this website for emergency maintenance decisions or for manufacturer procedures that belong in the approved
          technical data for the aircraft.
        </p>
        <h2 className="font-display text-3xl text-navy">Governing law</h2>
        <p>
          These terms are governed by the laws of the State of Florida, USA. They do not add a street address or a
          second business location beyond Sebastian, Florida.
        </p>
      </article>
    </Shell>
  );
}
