import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Shell } from "@/components/site/chrome";
import { breadcrumbSchema, pageHead, telHref } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/privacy-policy")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Privacy Policy | TPE 331 Consulting" }] };
    return pageHead({
      title: loaderData.seo.privacy.title,
      description: loaderData.seo.privacy.description,
      path: "/privacy-policy",
      verification: loaderData.analytics,
      schemas: [
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ]),
      ],
    });
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const site = Route.useLoaderData();
  const { business } = site;
  return (
    <Shell site={site} crumbs={[{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy-policy" }]}>
      <PageHero eyebrow="Privacy" title="Privacy policy" lede="How information sent through this website is handled." />
      <article className="mx-auto max-w-3xl space-y-5 px-5 py-16 text-lg">
        <p>
          {business.name}, {business.location}, uses this website to receive consultation enquiries and customer
          reviews. This policy describes that handling. It is not a claim that a particular analytics or advertising
          program is active.
        </p>
        <h2 className="font-display text-3xl text-navy">Enquiries</h2>
        <p>
          The contact and consultation forms ask for your name, email, phone, optional company, aircraft type,
          aircraft location, the service you need, a preferred consultation method, and a message. Those details are
          stored so the business can respond. They are visible to authorized staff, not on the public website.
        </p>
        <h2 className="font-display text-3xl text-navy">Reviews</h2>
        <p>
          A review includes your name, an email address that is not published, optional company and aircraft details,
          the service, a written comment, and a rating. It stays unpublished until staff approve it. You can ask for a
          review to be removed.
        </p>
        <h2 className="font-display text-3xl text-navy">Email</h2>
        <p>
          The business email is{" "}
          <a className="text-navy" href={`mailto:${business.email}`}>
            {business.email}
          </a>
          . A saved enquiry remains the record of your request even when an email notification is not delivered.
        </p>
        <h2 className="font-display text-3xl text-navy">Analytics</h2>
        <p>
          If a real Google Analytics measurement ID is added later, a consent choice is shown before any analytics
          cookie is set. No tracking ID is included until one is supplied. Search Console and Bing verification tags
          are added only when real codes are entered by staff.
        </p>
        <h2 className="font-display text-3xl text-navy">Contact</h2>
        <p>
          Privacy questions can be sent to{" "}
          <a className="text-navy" href={`mailto:${business.email}`}>
            {business.email}
          </a>{" "}
          or by phone at{" "}
          <a className="text-navy" href={telHref(business.phone)}>
            {business.phone}
          </a>
          .
        </p>
      </article>
    </Shell>
  );
}
