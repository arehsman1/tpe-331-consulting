import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import {
  DEFAULT_ABOUT,
  DEFAULT_BUSINESS,
  DEFAULT_EXPERTISE,
  DEFAULT_HOME,
  DEFAULT_ONSITE,
  DEFAULT_REMOTE,
  DEFAULT_SEO,
  type AboutContent,
  type Business,
  type HomeContent,
  type PageCopy,
  type SeoEntry,
} from "@/lib/content";

export type PublicCategory = {
  id: number;
  title: string;
  description: string;
  imageKey: string;
  sortOrder: number;
  items: { id: number; name: string; sortOrder: number }[];
};

export type PublicReview = {
  id: number;
  customerName: string;
  companyName: string | null;
  aircraftType: string | null;
  serviceReceived: string;
  body: string;
  rating: number;
  featured: boolean;
  reviewDate: string;
};

export type AnalyticsSettings = { ga4: string; gsc: string; bing: string };

export type PublicSite = {
  business: Business;
  home: HomeContent;
  about: AboutContent;
  onsite: PageCopy;
  remote: PageCopy;
  expertise: PageCopy;
  seo: Record<string, SeoEntry>;
  analytics: AnalyticsSettings;
  categories: PublicCategory[];
  reviews: PublicReview[];
};

type SettingRow = { key: string; value: string };

function readJson(raw: string | undefined): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function str(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

export async function loadPublicSite(): Promise<PublicSite> {
  const sql = await getSql();
  const settings = await sql<SettingRow>`select key, value from site_settings`;
  const bag = new Map(settings.map((row) => [row.key, readJson(row.value)]));

  const businessRaw = asObject(bag.get("business"));
  const socialsRaw = asObject(businessRaw.socials);
  const business: Business = {
    ...DEFAULT_BUSINESS,
    name: str(businessRaw.name, DEFAULT_BUSINESS.name),
    title: str(businessRaw.title, DEFAULT_BUSINESS.title),
    tagline: str(businessRaw.tagline, DEFAULT_BUSINESS.tagline),
    email: str(businessRaw.email, DEFAULT_BUSINESS.email),
    phone: str(businessRaw.phone, DEFAULT_BUSINESS.phone),
    location: str(businessRaw.location, DEFAULT_BUSINESS.location),
    socials: {
      linkedin: str(socialsRaw.linkedin, ""),
      facebook: str(socialsRaw.facebook, ""),
      instagram: str(socialsRaw.instagram, ""),
      x: str(socialsRaw.x, ""),
    },
  };

  const homeRaw = asObject(bag.get("home"));
  const home: HomeContent = {
    heading: str(homeRaw.heading, DEFAULT_HOME.heading),
    headline: str(homeRaw.headline, DEFAULT_HOME.headline),
    supporting: str(homeRaw.supporting, DEFAULT_HOME.supporting),
    heroImage: str(homeRaw.heroImage, DEFAULT_HOME.heroImage),
  };

  const aboutRaw = asObject(bag.get("about"));
  const about: AboutContent = {
    heading: str(aboutRaw.heading, DEFAULT_ABOUT.heading),
    body: str(aboutRaw.body, DEFAULT_ABOUT.body),
    image: str(aboutRaw.image, DEFAULT_ABOUT.image),
  };

  const onsiteRaw = asObject(bag.get("onsite"));
  const remoteRaw = asObject(bag.get("remote"));
  const expertiseRaw = asObject(bag.get("expertise"));
  const onsite: PageCopy = {
    heading: str(onsiteRaw.heading, DEFAULT_ONSITE.heading),
    intro: str(onsiteRaw.intro, DEFAULT_ONSITE.intro),
  };
  const remote: PageCopy = {
    heading: str(remoteRaw.heading, DEFAULT_REMOTE.heading),
    intro: str(remoteRaw.intro, DEFAULT_REMOTE.intro),
  };
  const expertise: PageCopy = {
    heading: str(expertiseRaw.heading, DEFAULT_EXPERTISE.heading),
    intro: str(expertiseRaw.intro, DEFAULT_EXPERTISE.intro),
  };

  const seoRaw = asObject(bag.get("seo"));
  const seo: Record<string, SeoEntry> = {};
  for (const [key, fallback] of Object.entries(DEFAULT_SEO)) {
    const entry = asObject(seoRaw[key]);
    seo[key] = {
      title: str(entry.title, fallback.title),
      description: str(entry.description, fallback.description),
    };
  }

  const analyticsRaw = asObject(bag.get("analytics"));
  const analytics: AnalyticsSettings = {
    ga4: str(analyticsRaw.ga4, ""),
    gsc: str(analyticsRaw.gsc, ""),
    bing: str(analyticsRaw.bing, ""),
  };

  const categories = await sql<{
    id: number;
    title: string;
    description: string;
    image_key: string;
    sort_order: number;
  }>`select id, title, description, image_key, sort_order from service_categories order by sort_order, id`;

  const items = await sql<{
    id: number;
    category_id: number;
    name: string;
    sort_order: number;
  }>`select id, category_id, name, sort_order from service_items order by sort_order, id`;

  const reviews = await sql<{
    id: number;
    customer_name: string;
    company_name: string | null;
    aircraft_type: string | null;
    service_received: string;
    body: string;
    rating: number;
    featured: boolean;
    review_date: string;
  }>`select id, customer_name, company_name, aircraft_type, service_received, body, rating, featured, review_date
     from reviews where status = 'approved' order by featured desc, review_date desc, id desc`;

  const mappedReviews: PublicReview[] = reviews.map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    companyName: row.company_name,
    aircraftType: row.aircraft_type,
    serviceReceived: row.service_received,
    body: row.body,
    rating: Number(row.rating),
    featured: Boolean(row.featured),
    reviewDate: String(row.review_date).slice(0, 10),
  }));

  return {
    business,
    home,
    about,
    onsite,
    remote,
    expertise,
    seo,
    analytics,
    categories: categories.map((category) => ({
      id: category.id,
      title: category.title,
      description: category.description,
      imageKey: category.image_key,
      sortOrder: category.sort_order,
      items: items
        .filter((item) => item.category_id === category.id)
        .map((item) => ({ id: item.id, name: item.name, sortOrder: item.sort_order })),
    })),
    reviews: mappedReviews,
  };
}

export const getPublicSite = createServerFn({ method: "GET" }).handler(async () => loadPublicSite());

type EnquiryInput = {
  fullName?: string;
  email?: string;
  phone?: string;
  company?: string;
  aircraftType?: string;
  aircraftLocation?: string;
  serviceRequired?: string;
  consultationMethod?: string;
  message?: string;
  companyWebsite?: string;
  startedAt?: number;
};

type ReviewInput = {
  customerName?: string;
  email?: string;
  companyName?: string;
  aircraftType?: string;
  serviceReceived?: string;
  body?: string;
  rating?: number;
  companyWebsite?: string;
  startedAt?: number;
};

function clean(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 255;
}

function pacing(startedAt: unknown, honeypot: unknown): string | null {
  if (typeof honeypot === "string" && honeypot.trim() !== "") return "silent";
  const started = typeof startedAt === "number" ? startedAt : 0;
  const elapsed = Date.now() - started;
  if (!started || elapsed < 2500 || elapsed > 1000 * 60 * 60 * 12) {
    return "Please take a moment to complete the form, then submit it again.";
  }
  return null;
}

async function recipientEmail() {
  const sql = await getSql();
  const rows = await sql<{ value: string }>`select value from site_settings where key = 'business'`;
  const parsed = readJson(rows[0]?.value);
  const email = str(asObject(parsed).email, "support@tpe331consulting.com");
  return validEmail(email) ? email : "support@tpe331consulting.com";
}

async function logNotification(kind: string, recordId: number, recipient: string) {
  const sql = await getSql();
  await sql`insert into notification_log (kind, record_id, recipient, status, detail)
    values (
      ${kind},
      ${recordId},
      ${recipient},
      ${"not_configured"},
      ${"Stored in the database. Email was not sent because SMTP host, port, and credentials for the business mailbox have not been provided. Do not treat this notification as delivered."}
    )`;
}

export const submitEnquiry = createServerFn({ method: "POST" })
  .validator((input: EnquiryInput) => input)
  .handler(async ({ data }) => {
    const pace = pacing(data.startedAt, data.companyWebsite);
    if (pace === "silent") return { ok: true as const };
    if (pace) return { ok: false as const, error: pace };

    const fullName = clean(data.fullName, 100);
    const email = clean(data.email, 255).toLowerCase();
    const phone = clean(data.phone, 40);
    const company = clean(data.company, 120);
    const aircraftType = clean(data.aircraftType, 120);
    const aircraftLocation = clean(data.aircraftLocation, 160);
    const serviceRequired = clean(data.serviceRequired, 160);
    const consultationMethod = clean(data.consultationMethod, 40);
    const message = clean(data.message, 3000);
    const phoneDigits = phone.replace(/\D/g, "");

    if (fullName.length < 2) return { ok: false as const, error: "Enter your full name." };
    if (!validEmail(email)) return { ok: false as const, error: "Enter a valid email address." };
    if (phoneDigits.length < 7) return { ok: false as const, error: "Enter a phone number." };
    if (aircraftType.length < 2) return { ok: false as const, error: "Enter the aircraft type." };
    if (aircraftLocation.length < 2) return { ok: false as const, error: "Enter the aircraft location." };
    if (serviceRequired.length < 2) return { ok: false as const, error: "Choose the service you need." };
    if (!["On-site", "Remote", "Either"].includes(consultationMethod)) {
      return { ok: false as const, error: "Choose a consultation method." };
    }
    if (message.length < 10) return { ok: false as const, error: "Please add a short message so we understand the request." };

    const sql = await getSql();
    const recent = await sql<{ id: number }>`
      select id from enquiries
      where email = ${email}
        and message = ${message}
        and created_at > now() - interval '48 hours'
      limit 1`;
    if (recent.length > 0) {
      return { ok: false as const, error: "This enquiry was already received. There is no need to send it again." };
    }
    const burst = await sql<{ n: number }>`
      select count(*)::int as n from enquiries
      where email = ${email} and created_at > now() - interval '1 hour'`;
    if (Number(burst[0]?.n ?? 0) >= 3) {
      return { ok: false as const, error: "Too many enquiries from this email in the last hour. Please call instead." };
    }

    const inserted = await sql<{ id: number }>`
      insert into enquiries (
        full_name, email, phone, company, aircraft_type, aircraft_location,
        service_required, consultation_method, message
      ) values (
        ${fullName}, ${email}, ${phone}, ${company || null}, ${aircraftType}, ${aircraftLocation},
        ${serviceRequired}, ${consultationMethod}, ${message}
      ) returning id`;

    const id = inserted[0]?.id;
    if (id) await logNotification("enquiry", id, await recipientEmail());
    return { ok: true as const };
  });

export const submitReview = createServerFn({ method: "POST" })
  .validator((input: ReviewInput) => input)
  .handler(async ({ data }) => {
    const pace = pacing(data.startedAt, data.companyWebsite);
    if (pace === "silent") return { ok: true as const };
    if (pace) return { ok: false as const, error: pace };

    const customerName = clean(data.customerName, 100);
    const email = clean(data.email, 255).toLowerCase();
    const companyName = clean(data.companyName, 120);
    const aircraftType = clean(data.aircraftType, 120);
    const serviceReceived = clean(data.serviceReceived, 160);
    const body = clean(data.body, 2000);
    const rating = Number(data.rating);

    if (customerName.length < 2) return { ok: false as const, error: "Enter your name." };
    if (!validEmail(email)) return { ok: false as const, error: "Enter a valid email address. It is not published." };
    if (serviceReceived.length < 2) return { ok: false as const, error: "Enter the service you received." };
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { ok: false as const, error: "Choose a star rating from 1 to 5." };
    }
    if (body.length < 20) return { ok: false as const, error: "Please write a review of at least a sentence or two." };

    const sql = await getSql();
    const recent = await sql<{ id: number }>`
      select id from reviews
      where email = ${email} and created_at > now() - interval '24 hours'
      limit 1`;
    if (recent.length > 0) {
      return { ok: false as const, error: "A review from this email was already received recently." };
    }
    const duplicate = await sql<{ id: number }>`select id from reviews where body = ${body} limit 1`;
    if (duplicate.length > 0) {
      return { ok: false as const, error: "This review has already been submitted." };
    }

    const inserted = await sql<{ id: number }>`
      insert into reviews (
        customer_name, email, company_name, aircraft_type, service_received, body, rating, status, featured
      ) values (
        ${customerName}, ${email}, ${companyName || null}, ${aircraftType || null}, ${serviceReceived},
        ${body}, ${rating}, 'pending', false
      ) returning id`;
    const id = inserted[0]?.id;
    if (id) await logNotification("review", id, await recipientEmail());
    return { ok: true as const };
  });
