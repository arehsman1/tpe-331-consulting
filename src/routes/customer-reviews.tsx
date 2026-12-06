import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Shell, Stars } from "@/components/site/chrome";
import { ReviewForm } from "@/components/site/forms";
import { breadcrumbSchema, pageHead } from "@/lib/content";
import { getPublicSite } from "@/lib/site.functions";

export const Route = createFileRoute("/customer-reviews")({
  loader: () => getPublicSite(),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "TPE 331 Consulting Reviews" }] };
    return pageHead({
      title: loaderData.seo.reviews.title,
      description: loaderData.seo.reviews.description,
      path: "/customer-reviews",
      verification: loaderData.analytics,
      schemas: [
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Customer Reviews", path: "/customer-reviews" },
        ]),
      ],
    });
  },
  component: ReviewsPage,
});

function ReviewsPage() {
  const site = Route.useLoaderData();
  const services = [...site.categories.map((category) => category.title), "On-Site Technical Services", "Remote Consultation", "Other"];
  return (
    <Shell
      site={site}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Customer Reviews", path: "/customer-reviews" },
      ]}
    >
      <PageHero
        eyebrow="Customer experiences"
        title="Customer reviews"
        lede="Only reviews that have been checked and approved are shown here. Nothing on this page is invented."
      />
      <section className="mx-auto max-w-7xl px-5 py-16">
        {site.reviews.length === 0 ? (
          <p className="max-w-2xl text-muted">No approved reviews yet. If you have used the service, you can share your experience below.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {site.reviews.map((review) => (
              <article key={review.id} className="border border-line bg-paper p-6">
                <Stars value={review.rating} />
                <h2 className="mt-4 font-display text-2xl text-navy">{review.serviceReceived}</h2>
                <p className="mt-3 leading-relaxed">{review.body}</p>
                <p className="mt-4 text-sm font-semibold text-navy">{review.customerName}</p>
                <p className="text-sm text-muted">
                  {[review.companyName, review.aircraftType].filter(Boolean).join(" · ")}
                  {review.companyName || review.aircraftType ? " · " : ""}
                  {review.reviewDate}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-3xl px-5 py-16">
          <h2 className="font-display text-4xl text-navy">Share your experience</h2>
          <p className="mt-3 mb-8 text-muted">
            Reviews are held for approval. Your email is used to limit repeat submissions and is not shown on the website.
          </p>
          <ReviewForm services={services} />
        </div>
      </section>
    </Shell>
  );
}
