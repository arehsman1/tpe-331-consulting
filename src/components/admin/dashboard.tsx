import { useEffect, useState } from "react";
import { ENQUIRY_STATUSES, PHOTO_KEYS } from "@/lib/content";
import type { PublicSite } from "@/lib/site.functions";
import {
  addAllowlistEmail,
  claimStaff,
  deleteCategory,
  deleteEnquiry,
  deleteReview,
  getAdminState,
  reorderCategories,
  saveCategory,
  saveContent,
  saveReview,
  setEnquiryStatus,
  type AdminEnquiry,
  type AdminReview,
} from "@/lib/admin.functions";

type AdminData = Awaited<ReturnType<typeof getAdminState>>;

const TABS = [
  ["overview", "Overview"],
  ["enquiries", "Enquiries"],
  ["reviews", "Reviews"],
  ["services", "Services"],
  ["content", "Content"],
  ["settings", "Settings"],
] as const;

export function Dashboard() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("overview");
  const [busy, setBusy] = useState(false);

  async function reload() {
    try {
      setData(await getAdminState());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The dashboard could not be loaded.");
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  if (!data) {
    return <p className="px-5 py-10 text-muted">{error || "Loading records…"}</p>;
  }
  if (!data.authorized) {
    return (
      <section className="mx-auto max-w-xl px-5 py-12">
        <h1 className="font-display text-4xl text-navy">Restricted</h1>
        <p className="mt-3 text-muted">
          Signed in as {data.email || "an account without an email"}. Enquiries and settings are not visible to this
          account.
        </p>
        {data.canClaim ? (
          <div className="mt-6 border border-line bg-paper p-5">
            <p>
              No administrator has been recorded yet. Claim this dashboard only if you are authorized to manage TPE
              331 CONSULTING. Do that before the site is shared publicly. The business mailbox
              support@tpe331consulting.com is already allowed and will be recognized when that account signs in.
            </p>
            <button
              type="button"
              className="btn btn-navy mt-4"
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void claimStaff()
                  .then((result) => {
                    if (!result.ok) setError(result.error);
                    return reload();
                  })
                  .finally(() => setBusy(false));
              }}
            >
              Claim administrator access
            </button>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">Ask the existing administrator to allow your email address.</p>
        )}
        {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      </section>
    );
  }

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto border-b border-line bg-paper px-3">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`min-h-12 shrink-0 px-3 text-sm font-semibold ${tab === id ? "border-b-2 border-gold text-navy" : "text-muted"}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {error ? <p className="mb-4 text-sm text-danger">{error}</p> : null}
        {tab === "overview" ? <Overview data={data} /> : null}
        {tab === "enquiries" ? <Enquiries rows={data.enquiries} onChanged={reload} /> : null}
        {tab === "reviews" ? <Reviews rows={data.reviews} onChanged={reload} /> : null}
        {tab === "services" ? <Services site={data.site} onChanged={reload} /> : null}
        {tab === "content" || tab === "settings" ? (
          <Editor site={data.site} mode={tab} onSaved={reload} allowlist={data.allowlist} />
        ) : null}
      </div>
    </div>
  );
}

function Overview({ data }: { data: Extract<AdminData, { authorized: true }> }) {
  const fresh = data.enquiries.filter((row) => row.status === "new").length;
  const pending = data.reviews.filter((row) => row.status === "pending").length;
  return (
    <section className="grid gap-4">
      <h1 className="font-display text-4xl text-navy">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="New enquiries" value={String(fresh)} />
        <Stat label="Pending reviews" value={String(pending)} />
        <Stat label="Published reviews" value={String(data.reviews.filter((row) => row.status === "approved").length)} />
      </div>
      <div className="border border-line bg-paper p-5 text-sm leading-relaxed">
        <h2 className="font-display text-2xl text-navy">Email delivery</h2>
        {data.smtpConfigured ? (
          <p className="mt-2">SMTP environment values are present. Delivery still has to be confirmed with a real test message.</p>
        ) : (
          <p className="mt-2">
            Email notifications are not active. Enquiries and reviews are stored in the database, which remains the
            record if mail cannot be sent. To send from support@tpe331consulting.com, the mailbox provider must supply
            the SMTP host, port, username, and password. Those values belong in server environment variables named
            SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS. They are not stored in the website pages, and no hostname or
            password has been invented here.
          </p>
        )}
        <p className="mt-3 text-muted">
          SPF, DKIM, and DMARC are set with the email host, not inside this dashboard. Google Search Console, Analytics,
          and Bing stay empty until real IDs are saved under Settings.
        </p>
      </div>
      {data.notes.length > 0 ? (
        <ul className="space-y-2 text-sm">
          {data.notes.slice(0, 5).map((note) => (
            <li key={note.id} className="border border-line bg-paper px-4 py-3">
              {note.kind} #{note.recordId} to {note.recipient}: {note.detail}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-paper p-5">
      <p className="font-display text-4xl text-navy">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

function Enquiries({ rows, onChanged }: { rows: AdminEnquiry[]; onChanged: () => Promise<void> }) {
  return (
    <section className="grid gap-4">
      <h1 className="font-display text-4xl text-navy">Enquiries</h1>
      {rows.length === 0 ? <p className="text-muted">No enquiries yet.</p> : null}
      {rows.map((row) => (
        <article key={row.id} className="border border-line bg-paper p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-navy">{row.fullName}</h2>
              <p className="text-sm text-muted">
                <a href={`mailto:${row.email}`}>{row.email}</a> · <a href={`tel:${row.phone}`}>{row.phone}</a>
              </p>
            </div>
            <label className="text-sm">
              Status
              <select
                className="field mt-1"
                value={row.status}
                onChange={(event) => {
                  void setEnquiryStatus({ data: { id: row.id, status: event.target.value } }).then(() => onChanged());
                }}
              >
                {ENQUIRY_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Company</dt>
              <dd>{row.company || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted">Aircraft</dt>
              <dd>{row.aircraftType}</dd>
            </div>
            <div>
              <dt className="text-muted">Location</dt>
              <dd>{row.aircraftLocation}</dd>
            </div>
            <div>
              <dt className="text-muted">Service</dt>
              <dd>{row.serviceRequired}</dd>
            </div>
            <div>
              <dt className="text-muted">Method</dt>
              <dd>{row.consultationMethod}</dd>
            </div>
          </dl>
          <p className="mt-3 whitespace-pre-wrap text-sm">{row.message}</p>
          <button
            type="button"
            className="mt-3 text-sm text-danger underline"
            onClick={() => {
              if (window.confirm("Delete this enquiry?")) {
                void deleteEnquiry({ data: { id: row.id } }).then(() => onChanged());
              }
            }}
          >
            Delete enquiry
          </button>
        </article>
      ))}
    </section>
  );
}

function Reviews({ rows, onChanged }: { rows: AdminReview[]; onChanged: () => Promise<void> }) {
  return (
    <section className="grid gap-4">
      <h1 className="font-display text-4xl text-navy">Reviews</h1>
      <p className="text-sm text-muted">Pending reviews are hidden from the website. Featuring is available only after approval.</p>
      {rows.length === 0 ? <p className="text-muted">No reviews have been submitted.</p> : null}
      {rows.map((row) => (
        <ReviewEditor key={`${row.id}-${row.status}-${row.featured}`} review={row} onChanged={onChanged} />
      ))}
    </section>
  );
}

function ReviewEditor({ review, onChanged }: { review: AdminReview; onChanged: () => Promise<void> }) {
  const [draft, setDraft] = useState(review);
  const [message, setMessage] = useState("");
  return (
    <form
      className="grid gap-3 border border-line bg-paper p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void saveReview({
          data: {
            id: draft.id,
            customerName: draft.customerName,
            companyName: draft.companyName ?? "",
            aircraftType: draft.aircraftType ?? "",
            serviceReceived: draft.serviceReceived,
            body: draft.body,
            rating: draft.rating,
            status: draft.status,
            featured: draft.featured,
            reviewDate: draft.reviewDate,
          },
        }).then((result) => {
          setMessage(result.ok ? "Saved." : result.error);
          if (result.ok) void onChanged();
        });
      }}
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Text label="Name" value={draft.customerName} onChange={(customerName) => setDraft({ ...draft, customerName })} />
        <Text label="Email (private)" value={draft.email} onChange={() => undefined} readOnly />
        <Text label="Company" value={draft.companyName ?? ""} onChange={(companyName) => setDraft({ ...draft, companyName })} />
        <Text label="Aircraft" value={draft.aircraftType ?? ""} onChange={(aircraftType) => setDraft({ ...draft, aircraftType })} />
        <Text label="Service" value={draft.serviceReceived} onChange={(serviceReceived) => setDraft({ ...draft, serviceReceived })} />
        <Text label="Review date" value={draft.reviewDate} onChange={(reviewDate) => setDraft({ ...draft, reviewDate })} />
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        Review
        <textarea className="field min-h-28 font-normal" value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} />
      </label>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">
          Rating
          <input className="field" type="number" min={1} max={5} value={draft.rating} onChange={(event) => setDraft({ ...draft, rating: Number(event.target.value) })} />
        </label>
        <label className="text-sm">
          Status
          <select className="field" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value, featured: event.target.value === "approved" ? draft.featured : false })}>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.featured} disabled={draft.status !== "approved"} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} />
          Feature on homepage
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="btn btn-navy" type="submit">Save review</button>
        <button
          className="btn btn-line"
          type="button"
          onClick={() => {
            if (window.confirm("Delete this review?")) void deleteReview({ data: { id: review.id } }).then(() => onChanged());
          }}
        >
          Delete
        </button>
        {message ? <p className="self-center text-sm">{message}</p> : null}
      </div>
    </form>
  );
}

function Services({ site, onChanged }: { site: PublicSite; onChanged: () => Promise<void> }) {
  const [fresh, setFresh] = useState({ title: "", description: "", imageKey: "engine", items: "" });
  return (
    <section className="grid gap-6">
      <h1 className="font-display text-4xl text-navy">Services</h1>
      {site.categories.map((category, index) => (
        <CategoryEditor
          key={category.id}
          category={category}
          onChanged={onChanged}
          onMove={(direction) => {
            const ids = site.categories.map((item) => item.id);
            const next = index + direction;
            if (next < 0 || next >= ids.length) return;
            const swap = ids[index];
            ids[index] = ids[next];
            ids[next] = swap;
            void reorderCategories({ data: { ids } }).then(() => onChanged());
          }}
        />
      ))}
      <form
        className="grid gap-3 border border-dashed border-line p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void saveCategory({
            data: {
              title: fresh.title,
              description: fresh.description,
              imageKey: fresh.imageKey,
              items: fresh.items.split("\n"),
            },
          }).then(() => {
            setFresh({ title: "", description: "", imageKey: "engine", items: "" });
            void onChanged();
          });
        }}
      >
        <h2 className="font-display text-2xl text-navy">Add a category</h2>
        <Text label="Title" value={fresh.title} onChange={(title) => setFresh({ ...fresh, title })} />
        <label className="grid gap-1 text-sm font-semibold">
          Description
          <textarea className="field min-h-24 font-normal" value={fresh.description} onChange={(event) => setFresh({ ...fresh, description: event.target.value })} />
        </label>
        <ImageSelect value={fresh.imageKey} onChange={(imageKey) => setFresh({ ...fresh, imageKey })} />
        <label className="grid gap-1 text-sm font-semibold">
          Items, one per line
          <textarea className="field min-h-24 font-normal" value={fresh.items} onChange={(event) => setFresh({ ...fresh, items: event.target.value })} />
        </label>
        <button className="btn btn-navy w-fit" type="submit">Add category</button>
      </form>
    </section>
  );
}

function CategoryEditor({
  category,
  onChanged,
  onMove,
}: {
  category: PublicSite["categories"][number];
  onChanged: () => Promise<void>;
  onMove: (direction: number) => void;
}) {
  const [title, setTitle] = useState(category.title);
  const [description, setDescription] = useState(category.description);
  const [imageKey, setImageKey] = useState(category.imageKey);
  const [items, setItems] = useState(category.items.map((item) => item.name).join("\n"));
  return (
    <form
      className="grid gap-3 border border-line bg-paper p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void saveCategory({ data: { id: category.id, title, description, imageKey, items: items.split("\n") } }).then(() => onChanged());
      }}
    >
      <Text label="Title" value={title} onChange={setTitle} />
      <label className="grid gap-1 text-sm font-semibold">
        Description
        <textarea className="field min-h-24 font-normal" value={description} onChange={(event) => setDescription(event.target.value)} />
      </label>
      <ImageSelect value={imageKey} onChange={setImageKey} />
      <label className="grid gap-1 text-sm font-semibold">
        Items, one per line
        <textarea className="field min-h-28 font-normal" value={items} onChange={(event) => setItems(event.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-navy" type="submit">Save category</button>
        <button className="btn btn-line" type="button" onClick={() => onMove(-1)}>Move up</button>
        <button className="btn btn-line" type="button" onClick={() => onMove(1)}>Move down</button>
        <button
          className="btn btn-line"
          type="button"
          onClick={() => {
            if (window.confirm("Delete this category and its items?")) {
              void deleteCategory({ data: { id: category.id } }).then(() => onChanged());
            }
          }}
        >
          Delete
        </button>
      </div>
    </form>
  );
}

function Editor({
  site,
  mode,
  onSaved,
  allowlist,
}: {
  site: PublicSite;
  mode: "content" | "settings";
  onSaved: () => Promise<void>;
  allowlist: string[];
}) {
  const [draft, setDraft] = useState(site);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  async function save() {
    const result = await saveContent({
      data: {
        business: draft.business,
        home: draft.home,
        about: draft.about,
        onsite: draft.onsite,
        remote: draft.remote,
        expertise: draft.expertise,
        seo: draft.seo,
        analytics: draft.analytics,
      },
    });
    setMessage(result.ok ? "Saved." : result.error);
    if (result.ok) await onSaved();
  }

  if (mode === "settings") {
    return (
      <section className="grid gap-4">
        <h1 className="font-display text-4xl text-navy">Website settings</h1>
        <Text label="Business name" value={draft.business.name} onChange={(name) => setDraft({ ...draft, business: { ...draft.business, name } })} />
        <Text label="Website title" value={draft.business.title} onChange={(title) => setDraft({ ...draft, business: { ...draft.business, title } })} />
        <Text label="Tagline" value={draft.business.tagline} onChange={(tagline) => setDraft({ ...draft, business: { ...draft.business, tagline } })} />
        <Text label="Business email" value={draft.business.email} onChange={(value) => setDraft({ ...draft, business: { ...draft.business, email: value } })} />
        <Text label="Phone" value={draft.business.phone} onChange={(phone) => setDraft({ ...draft, business: { ...draft.business, phone } })} />
        <Text label="Location" value={draft.business.location} onChange={(location) => setDraft({ ...draft, business: { ...draft.business, location } })} />
        <Text label="LinkedIn URL" value={draft.business.socials.linkedin} onChange={(linkedin) => setDraft({ ...draft, business: { ...draft.business, socials: { ...draft.business.socials, linkedin } } })} />
        <Text label="Facebook URL" value={draft.business.socials.facebook} onChange={(facebook) => setDraft({ ...draft, business: { ...draft.business, socials: { ...draft.business.socials, facebook } } })} />
        <Text label="Instagram URL" value={draft.business.socials.instagram} onChange={(instagram) => setDraft({ ...draft, business: { ...draft.business, socials: { ...draft.business.socials, instagram } } })} />
        <Text label="X URL" value={draft.business.socials.x} onChange={(x) => setDraft({ ...draft, business: { ...draft.business, socials: { ...draft.business.socials, x } } })} />
        <Text label="Google Analytics 4 ID" value={draft.analytics.ga4} onChange={(ga4) => setDraft({ ...draft, analytics: { ...draft.analytics, ga4 } })} />
        <Text label="Google Search Console verification" value={draft.analytics.gsc} onChange={(gsc) => setDraft({ ...draft, analytics: { ...draft.analytics, gsc } })} />
        <Text label="Bing verification" value={draft.analytics.bing} onChange={(bing) => setDraft({ ...draft, analytics: { ...draft.analytics, bing } })} />
        <button className="btn btn-navy w-fit" type="button" onClick={() => void save()}>Save settings</button>
        {message ? <p className="text-sm">{message}</p> : null}
        <div className="border border-line bg-paper p-4">
          <h2 className="font-display text-2xl text-navy">Staff emails</h2>
          <p className="mt-2 text-sm text-muted">An allowed email becomes staff the next time that person signs in with Google or X.</p>
          <ul className="mt-3 text-sm">{allowlist.map((item) => <li key={item}>{item}</li>)}</ul>
          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              void addAllowlistEmail({ data: { email } }).then(() => {
                setEmail("");
                void onSaved();
              });
            }}
          >
            <input className="field" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" />
            <button className="btn btn-line" type="submit">Allow email</button>
          </form>
        </div>
        <DomainNotes />
      </section>
    );
  }

  return (
    <section className="grid gap-4">
      <h1 className="font-display text-4xl text-navy">Website content</h1>
      <Text label="Homepage heading" value={draft.home.heading} onChange={(heading) => setDraft({ ...draft, home: { ...draft.home, heading } })} />
      <Text label="Homepage headline" value={draft.home.headline} onChange={(headline) => setDraft({ ...draft, home: { ...draft.home, headline } })} />
      <label className="grid gap-1 text-sm font-semibold">
        Homepage supporting text
        <textarea className="field min-h-28 font-normal" value={draft.home.supporting} onChange={(event) => setDraft({ ...draft, home: { ...draft.home, supporting: event.target.value } })} />
      </label>
      <ImageSelect value={draft.home.heroImage} onChange={(heroImage) => setDraft({ ...draft, home: { ...draft.home, heroImage } })} />
      <Text label="About heading" value={draft.about.heading} onChange={(heading) => setDraft({ ...draft, about: { ...draft.about, heading } })} />
      <label className="grid gap-1 text-sm font-semibold">
        About text
        <textarea className="field min-h-48 font-normal" value={draft.about.body} onChange={(event) => setDraft({ ...draft, about: { ...draft.about, body: event.target.value } })} />
      </label>
      <ImageSelect value={draft.about.image} onChange={(image) => setDraft({ ...draft, about: { ...draft.about, image } })} />
      <Text label="On-site heading" value={draft.onsite.heading} onChange={(heading) => setDraft({ ...draft, onsite: { ...draft.onsite, heading } })} />
      <label className="grid gap-1 text-sm font-semibold">
        On-site introduction
        <textarea className="field min-h-28 font-normal" value={draft.onsite.intro} onChange={(event) => setDraft({ ...draft, onsite: { ...draft.onsite, intro: event.target.value } })} />
      </label>
      <Text label="Remote heading" value={draft.remote.heading} onChange={(heading) => setDraft({ ...draft, remote: { ...draft.remote, heading } })} />
      <label className="grid gap-1 text-sm font-semibold">
        Remote introduction
        <textarea className="field min-h-28 font-normal" value={draft.remote.intro} onChange={(event) => setDraft({ ...draft, remote: { ...draft.remote, intro: event.target.value } })} />
      </label>
      <Text label="Expertise heading" value={draft.expertise.heading} onChange={(heading) => setDraft({ ...draft, expertise: { ...draft.expertise, heading } })} />
      <label className="grid gap-1 text-sm font-semibold">
        Expertise introduction
        <textarea className="field min-h-28 font-normal" value={draft.expertise.intro} onChange={(event) => setDraft({ ...draft, expertise: { ...draft.expertise, intro: event.target.value } })} />
      </label>
      {Object.entries(draft.seo).map(([key, entry]) => (
        <div key={key} className="grid gap-2 border border-line p-3">
          <p className="text-xs font-semibold tracking-widest uppercase">{key}</p>
          <Text label="SEO title" value={entry.title} onChange={(title) => setDraft({ ...draft, seo: { ...draft.seo, [key]: { ...entry, title } } })} />
          <label className="grid gap-1 text-sm font-semibold">
            Meta description
            <textarea className="field min-h-20 font-normal" value={entry.description} onChange={(event) => setDraft({ ...draft, seo: { ...draft.seo, [key]: { ...entry, description: event.target.value } } })} />
          </label>
        </div>
      ))}
      <button className="btn btn-navy w-fit" type="button" onClick={() => void save()}>Save content</button>
      {message ? <p className="text-sm">{message}</p> : null}
    </section>
  );
}

function DomainNotes() {
  return (
    <div className="border border-line bg-paper p-4 text-sm leading-relaxed">
      <h2 className="font-display text-2xl text-navy">Domain and email, when you are ready</h2>
      <p className="mt-2">
        The preferred public address is www.tpe331consulting.com. This preview is not that domain, and SSL on that
        domain is not claimed as active. At the host: point the root and www DNS records to the host, choose one
        canonical host, turn on the host’s certificate, and redirect HTTP to HTTPS. Confirm the site loads on the
        real domain before telling anyone it is connected.
      </p>
      <p className="mt-2">
        Search Console, Bing Webmaster Tools, and Analytics each give you a verification code or measurement ID.
        Paste only those real values above. Nothing is tracked until you do.
      </p>
    </div>
  );
}

function ImageSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const known = PHOTO_KEYS.includes(value);
  return (
    <label className="grid gap-1 text-sm font-semibold">
      Photograph
      <select className="field font-normal" value={known ? value : "custom"} onChange={(event) => onChange(event.target.value === "custom" ? "https://" : event.target.value)}>
        {PHOTO_KEYS.map((key) => (
          <option key={key} value={key}>{key}</option>
        ))}
        <option value="custom">HTTPS image address</option>
      </select>
      {!known ? <input className="field font-normal" value={value} onChange={(event) => onChange(event.target.value)} /> : null}
    </label>
  );
}

function Text({
  label,
  value,
  onChange,
  readOnly,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      <input className="field font-normal" value={value} readOnly={readOnly} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
