import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { PHOTO_KEYS } from "@/lib/content";
import type { PublicSite } from "@/lib/site.functions";
import { loadPublicSite } from "@/lib/site.functions";

type Access =
  | { isStaff: true; email: string }
  | { isStaff: false; email: string; canClaim: boolean };

async function resolveAccess(userId: string): Promise<Access> {
  const sql = await getSql();
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  const email = (users[0]?.email ?? "").trim().toLowerCase();
  if (!email) return { isStaff: false, email: "", canClaim: false };

  const existing = await sql<{ user_id: string }>`select user_id from staff where user_id = ${userId} limit 1`;
  if (existing.length > 0) return { isStaff: true, email };

  const allowed = await sql<{ email: string }>`select email from staff_allowlist where lower(email) = ${email} limit 1`;
  if (allowed.length > 0) {
    await sql`insert into staff (user_id, email) values (${userId}, ${email})
      on conflict (user_id) do update set email = excluded.email`;
    return { isStaff: true, email };
  }

  const countRows = await sql<{ n: number }>`select count(*)::int as n from staff`;
  return { isStaff: false, email, canClaim: Number(countRows[0]?.n ?? 0) === 0 };
}

async function assertStaff(userId: string) {
  const access = await resolveAccess(userId);
  if (!access.isStaff) {
    throw new Error("Unauthorized");
  }
  return access;
}

export type AdminEnquiry = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  company: string | null;
  aircraftType: string;
  aircraftLocation: string;
  serviceRequired: string;
  consultationMethod: string;
  message: string;
  status: string;
  createdAt: string;
};

export type AdminReview = {
  id: number;
  customerName: string;
  email: string;
  companyName: string | null;
  aircraftType: string | null;
  serviceReceived: string;
  body: string;
  rating: number;
  status: string;
  featured: boolean;
  reviewDate: string;
  createdAt: string;
};

export type AdminNote = {
  id: number;
  kind: string;
  recordId: number;
  recipient: string;
  status: string;
  detail: string;
  createdAt: string;
};

export const getAdminState = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const access = await resolveAccess(context.userId);
    if (!access.isStaff) {
      return {
        authorized: false as const,
        email: access.email,
        canClaim: access.canClaim,
      };
    }
    const sql = await getSql();
    const site: PublicSite = await loadPublicSite();
    const enquiries = await sql<{
      id: number;
      full_name: string;
      email: string;
      phone: string;
      company: string | null;
      aircraft_type: string;
      aircraft_location: string;
      service_required: string;
      consultation_method: string;
      message: string;
      status: string;
      created_at: string;
    }>`select id, full_name, email, phone, company, aircraft_type, aircraft_location, service_required,
              consultation_method, message, status, created_at
       from enquiries order by created_at desc, id desc`;
    const reviews = await sql<{
      id: number;
      customer_name: string;
      email: string;
      company_name: string | null;
      aircraft_type: string | null;
      service_received: string;
      body: string;
      rating: number;
      status: string;
      featured: boolean;
      review_date: string;
      created_at: string;
    }>`select id, customer_name, email, company_name, aircraft_type, service_received, body, rating,
              status, featured, review_date, created_at
       from reviews order by created_at desc, id desc`;
    const notes = await sql<{
      id: number;
      kind: string;
      record_id: number;
      recipient: string;
      status: string;
      detail: string;
      created_at: string;
    }>`select id, kind, record_id, recipient, status, detail, created_at
       from notification_log order by created_at desc limit 20`;
    const allowlist = await sql<{ email: string }>`select email from staff_allowlist order by email`;
    const staff = await sql<{ user_id: string; email: string }>`select user_id, email from staff order by created_at`;

    return {
      authorized: true as const,
      email: access.email,
      site,
      allowlist: allowlist.map((row) => row.email),
      staff: staff.map((row) => ({ userId: row.user_id, email: row.email })),
      enquiries: enquiries.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        phone: row.phone,
        company: row.company,
        aircraftType: row.aircraft_type,
        aircraftLocation: row.aircraft_location,
        serviceRequired: row.service_required,
        consultationMethod: row.consultation_method,
        message: row.message,
        status: row.status,
        createdAt: new Date(row.created_at).toISOString(),
      })),
      reviews: reviews.map((row) => ({
        id: row.id,
        customerName: row.customer_name,
        email: row.email,
        companyName: row.company_name,
        aircraftType: row.aircraft_type,
        serviceReceived: row.service_received,
        body: row.body,
        rating: Number(row.rating),
        status: row.status,
        featured: Boolean(row.featured),
        reviewDate: String(row.review_date).slice(0, 10),
        createdAt: new Date(row.created_at).toISOString(),
      })),
      notes: notes.map((row) => ({
        id: row.id,
        kind: row.kind,
        recordId: row.record_id,
        recipient: row.recipient,
        status: row.status,
        detail: row.detail,
        createdAt: new Date(row.created_at).toISOString(),
      })),
      smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    };
  });

export const claimStaff = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const access = await resolveAccess(context.userId);
    if (access.isStaff) return { ok: true as const };
    if (!access.canClaim || !access.email) {
      return { ok: false as const, error: "An administrator already exists for this website." };
    }
    const sql = await getSql();
    const inserted = await sql<{ user_id: string }>`
      insert into staff (user_id, email)
      select ${context.userId}, ${access.email}
      where not exists (select 1 from staff)
      returning user_id`;
    if (!inserted.length) {
      return { ok: false as const, error: "An administrator already exists for this website." };
    }
    return { ok: true as const };
  });

type ContentPayload = {
  business: PublicSite["business"];
  home: PublicSite["home"];
  about: PublicSite["about"];
  onsite: PublicSite["onsite"];
  remote: PublicSite["remote"];
  expertise: PublicSite["expertise"];
  seo: PublicSite["seo"];
  analytics: PublicSite["analytics"];
};

function clip(value: unknown, max: number) {
  return String(value ?? "").replace(/\u0000/g, "").trim().slice(0, max);
}

function httpsOrKey(value: string) {
  if (PHOTO_KEYS.includes(value)) return value;
  if (/^https:\/\/[^\s]+$/i.test(value)) return value;
  return "engine";
}

export const saveContent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: ContentPayload) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const business = {
      name: clip(data.business?.name, 120) || "TPE 331 CONSULTING",
      title: clip(data.business?.title, 120) || "TPE 331 Flight Advisors",
      tagline: clip(data.business?.tagline, 180),
      email: clip(data.business?.email, 255).toLowerCase(),
      phone: clip(data.business?.phone, 40),
      location: clip(data.business?.location, 160),
      socials: {
        linkedin: socialUrl(data.business?.socials?.linkedin),
        facebook: socialUrl(data.business?.socials?.facebook),
        instagram: socialUrl(data.business?.socials?.instagram),
        x: socialUrl(data.business?.socials?.x),
      },
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(business.email)) {
      return { ok: false as const, error: "Enter a valid business email." };
    }
    const home = {
      heading: clip(data.home?.heading, 160),
      headline: clip(data.home?.headline, 240),
      supporting: clip(data.home?.supporting, 800),
      heroImage: httpsOrKey(clip(data.home?.heroImage, 400)),
    };
    const about = {
      heading: clip(data.about?.heading, 160),
      body: clip(data.about?.body, 6000),
      image: httpsOrKey(clip(data.about?.image, 400)),
    };
    const onsite = { heading: clip(data.onsite?.heading, 160), intro: clip(data.onsite?.intro, 2000) };
    const remote = { heading: clip(data.remote?.heading, 160), intro: clip(data.remote?.intro, 2000) };
    const expertise = {
      heading: clip(data.expertise?.heading, 160),
      intro: clip(data.expertise?.intro, 2000),
    };
    const seo: Record<string, { title: string; description: string }> = {};
    const source = data.seo && typeof data.seo === "object" ? data.seo : {};
    for (const [key, entry] of Object.entries(source)) {
      seo[key] = {
        title: clip(entry?.title, 160),
        description: clip(entry?.description, 320),
      };
    }
    const ga4 = clip(data.analytics?.ga4, 32);
    const gsc = clip(data.analytics?.gsc, 100);
    const bing = clip(data.analytics?.bing, 100);
    if (ga4 && !/^G-[A-Z0-9]+$/.test(ga4)) {
      return { ok: false as const, error: "Google Analytics 4 measurement IDs look like G-XXXXXXXX." };
    }
    const analytics = { ga4, gsc, bing };
    const sql = await getSql();
    const pairs: Array<[string, unknown]> = [
      ["business", business],
      ["home", home],
      ["about", about],
      ["onsite", onsite],
      ["remote", remote],
      ["expertise", expertise],
      ["seo", seo],
      ["analytics", analytics],
    ];
    for (const [key, value] of pairs) {
      const json = JSON.stringify(value);
      await sql`insert into site_settings (key, value, updated_at) values (${key}, ${json}, now())
        on conflict (key) do update set value = excluded.value, updated_at = now()`;
    }
    return { ok: true as const };
  });

function socialUrl(value: unknown) {
  const url = clip(value, 300);
  if (!url) return "";
  if (!/^https:\/\/[^\s]+$/i.test(url)) return "";
  return url;
}

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: number; title: string; description: string; imageKey: string; items: string[] }) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const title = clip(data.title, 160);
    const description = clip(data.description, 1200);
    const imageKey = httpsOrKey(clip(data.imageKey, 400));
    const items = (data.items ?? []).map((item) => clip(item, 180)).filter(Boolean);
    if (title.length < 3) return { ok: false as const, error: "A service category needs a title." };
    const sql = await getSql();
    let categoryId = Number(data.id);
    if (categoryId) {
      await sql`update service_categories set title = ${title}, description = ${description}, image_key = ${imageKey}
        where id = ${categoryId}`;
      await sql`delete from service_items where category_id = ${categoryId}`;
    } else {
      const orderRows = await sql<{ n: number }>`select coalesce(max(sort_order), 0)::int as n from service_categories`;
      const sort = Number(orderRows[0]?.n ?? 0) + 1;
      const inserted = await sql<{ id: number }>`
        insert into service_categories (title, description, image_key, sort_order)
        values (${title}, ${description}, ${imageKey}, ${sort}) returning id`;
      categoryId = inserted[0]?.id ?? 0;
    }
    for (let index = 0; index < items.length; index += 1) {
      await sql`insert into service_items (category_id, name, sort_order) values (${categoryId}, ${items[index]}, ${index + 1})`;
    }
    return { ok: true as const };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const sql = await getSql();
    await sql`delete from service_categories where id = ${Number(data.id)}`;
    return { ok: true as const };
  });

export const reorderCategories = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { ids: number[] }) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const sql = await getSql();
    const ids = Array.isArray(data.ids) ? data.ids.map(Number).filter((id) => Number.isInteger(id)) : [];
    for (let index = 0; index < ids.length; index += 1) {
      await sql`update service_categories set sort_order = ${index + 1} where id = ${ids[index]}`;
    }
    return { ok: true as const };
  });

export const setEnquiryStatus = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number; status: string }) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const status = data.status;
    if (!["new", "contacted", "in_progress", "completed"].includes(status)) {
      return { ok: false as const, error: "Unknown status." };
    }
    const sql = await getSql();
    await sql`update enquiries set status = ${status} where id = ${Number(data.id)}`;
    return { ok: true as const };
  });

export const deleteEnquiry = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const sql = await getSql();
    await sql`delete from enquiries where id = ${Number(data.id)}`;
    return { ok: true as const };
  });

export const saveReview = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (input: {
      id: number;
      customerName: string;
      companyName: string;
      aircraftType: string;
      serviceReceived: string;
      body: string;
      rating: number;
      status: string;
      featured: boolean;
      reviewDate: string;
    }) => input,
  )
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const status = ["pending", "approved", "rejected"].includes(data.status) ? data.status : "pending";
    const rating = Number(data.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { ok: false as const, error: "Rating must be from 1 to 5." };
    }
    const featured = Boolean(data.featured) && status === "approved";
    const reviewDate = /^\d{4}-\d{2}-\d{2}$/.test(data.reviewDate) ? data.reviewDate : new Date().toISOString().slice(0, 10);
    const sql = await getSql();
    await sql`update reviews set
      customer_name = ${clip(data.customerName, 100)},
      company_name = ${clip(data.companyName, 120) || null},
      aircraft_type = ${clip(data.aircraftType, 120) || null},
      service_received = ${clip(data.serviceReceived, 160)},
      body = ${clip(data.body, 2000)},
      rating = ${rating},
      status = ${status},
      featured = ${featured},
      review_date = ${reviewDate}
      where id = ${Number(data.id)}`;
    return { ok: true as const };
  });

export const deleteReview = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number }) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const sql = await getSql();
    await sql`delete from reviews where id = ${Number(data.id)}`;
    return { ok: true as const };
  });

export const addAllowlistEmail = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { email: string }) => input)
  .handler(async ({ context, data }) => {
    await assertStaff(context.userId);
    const email = clip(data.email, 255).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false as const, error: "Enter a valid email address." };
    }
    const sql = await getSql();
    await sql`insert into staff_allowlist (email) values (${email}) on conflict (email) do nothing`;
    return { ok: true as const };
  });
