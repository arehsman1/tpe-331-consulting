export const OFFICIAL_ORIGIN = "https://www.tpe331consulting.com";

export const COMPLIANCE_NOTE =
  "The FAA Airframe and Powerplant (A&P) certificate is held by the individual professional, not by the business. TPE 331 CONSULTING is not described as an FAA-certificated repair station. Inspection and maintenance support are subject to applicable FAA regulations, authorization, and maintenance requirements. Technical consultation does not by itself authorize regulated maintenance or approve an aircraft for return to service.";

export type Business = {
  name: string;
  title: string;
  tagline: string;
  email: string;
  phone: string;
  location: string;
  socials: {
    linkedin: string;
    facebook: string;
    instagram: string;
    x: string;
  };
};

export type HomeContent = {
  heading: string;
  headline: string;
  supporting: string;
  heroImage: string;
};

export type AboutContent = {
  heading: string;
  body: string;
  image: string;
};

export type PageCopy = {
  heading: string;
  intro: string;
};

export type SeoEntry = { title: string; description: string };

export const DEFAULT_BUSINESS: Business = {
  name: "TPE 331 CONSULTING",
  title: "TPE 331 Flight Advisors",
  tagline: "Expertise. Precision. Aviation Excellence.",
  email: "support@tpe331consulting.com",
  phone: "772-571-7616",
  location: "Sebastian, Florida, USA",
  socials: { linkedin: "", facebook: "", instagram: "", x: "" },
};

export const DEFAULT_HOME: HomeContent = {
  heading: "TPE 331 CONSULTING",
  headline: "Specialized TPE 331 Engine Expertise. Professional Aviation Technical Support.",
  supporting:
    "Providing experienced technical consultation, troubleshooting, engine performance support, inspections and pre-purchase technical consultation for TPE 331 engines and associated aircraft.",
  heroImage: "hero",
};

export const DEFAULT_ABOUT: AboutContent = {
  heading: "About TPE 331 CONSULTING",
  body: "TPE 331 CONSULTING provides specialized technical consultation and support for TPE 331 turboprop engines and aircraft equipped with these engines.\n\nOur expertise is backed by over 40 years of experience as an FAA-licensed Airframe and Powerplant (A&P) professional, along with a degree in Aircraft Maintenance from Embry-Riddle Aeronautical University in Daytona Beach, Florida.\n\nWith 25 years of experience building new and overhauling turboprop engines and 20 years specializing in TPE 331 engines, we bring extensive hands-on aviation experience and technical knowledge to every consultation.\n\nOur commitment is to provide dependable technical support, professional guidance, precision and safety to aircraft owners, operators and prospective buyers.",
  image: "inspection",
};

export const DEFAULT_ONSITE: PageCopy = {
  heading: "On-Site Technical Services",
  intro:
    "TPE 331 CONSULTING offers on-site technical consultation, inspections, troubleshooting, and maintenance support at customer locations. The business can travel to assist customers at their facilities or designated aircraft locations.",
};

export const DEFAULT_REMOTE: PageCopy = {
  heading: "Remote Consultation",
  intro:
    "Remote technical consultation is available for customers in the United States and internationally, including operators and buyers in Europe. There is no claim of an office outside Sebastian, Florida. Distance is handled by a direct technical discussion of the engine, the aircraft, and the question in front of you.",
};

export const DEFAULT_EXPERTISE: PageCopy = {
  heading: "TPE 331 Expertise",
  intro:
    "The work is concentrated on the TPE 331 turboprop and the aircraft that use it. That focus covers troubleshooting, engine performance, aircraft-related technical support, pre-purchase consultation, and practical guidance for owners, operators, and prospective buyers.",
};

export const DEFAULT_SEO: Record<string, SeoEntry> = {
  home: {
    title: "TPE 331 Consulting | Turboprop Engine Technical Expertise",
    description:
      "Technical consultation for TPE 331 turboprop engines from Sebastian, Florida. Troubleshooting, performance support, inspections, and pre-purchase guidance.",
  },
  about: {
    title: "About TPE 331 Consulting | Aviation Experience & Expertise",
    description:
      "FAA-licensed A&P experience, Embry-Riddle aircraft maintenance training, and 20 years focused on TPE 331 engines. The background behind TPE 331 Consulting.",
  },
  services: {
    title: "TPE 331 Engine Consulting Services | Troubleshooting & Inspections",
    description:
      "TPE 331 troubleshooting, performance adjustments, rigging, flight-operations guidance, inspections, and pre-purchase technical consultation.",
  },
  expertise: {
    title: "TPE 331 Engine Expertise | Technical Aviation Consulting",
    description:
      "Specialized technical support for TPE 331 engines and the aircraft they power, from diagnostics and performance to pre-purchase guidance.",
  },
  onsite: {
    title: "On-Site TPE 331 Engine Technical Consulting | USA",
    description:
      "On-site TPE 331 consultation, inspections, and troubleshooting at your facility or aircraft location. Travel expenses are agreed before any trip.",
  },
  remote: {
    title: "Remote TPE 331 Engine Consultation | International Support",
    description:
      "Remote TPE 331 consultation for customers in the United States, Europe, and other markets. Troubleshooting, performance, and pre-purchase guidance.",
  },
  reviews: {
    title: "TPE 331 Consulting Reviews | Customer Experiences",
    description:
      "Read approved customer experiences with TPE 331 Consulting, or share your own. Reviews are published only after they are checked.",
  },
  contact: {
    title: "Contact TPE 331 Consulting | Sebastian, Florida",
    description:
      "Request TPE 331 technical consultation. Sebastian, Florida. Email support@tpe331consulting.com or call 772-571-7616.",
  },
  privacy: {
    title: "Privacy Policy | TPE 331 Consulting",
    description:
      "How TPE 331 Consulting handles enquiries, reviews, and website information. Contact support@tpe331consulting.com with privacy questions.",
  },
  terms: {
    title: "Terms and Conditions | TPE 331 Consulting",
    description:
      "Terms for using the TPE 331 Consulting website and requesting technical consultation, including scope of advice and the on-site travel policy.",
  },
};

export const NAV = [
  { to: "/about-us", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/tpe-331-expertise", label: "Expertise" },
  { to: "/on-site-services", label: "On-Site" },
  { to: "/remote-consultation", label: "Remote" },
  { to: "/customer-reviews", label: "Reviews" },
  { to: "/contact-us", label: "Contact" },
] as const;

export const HIGHLIGHTS = [
  { figure: "40+", label: "Years of Aviation Experience" },
  { figure: "A&P", label: "FAA Airframe and Powerplant (A&P) Licensed Professional" },
  { figure: "25", label: "Years Building New and Overhauling Turboprop Engines" },
  { figure: "20", label: "Years of Specialized TPE 331 Experience" },
  { figure: "TPE 331", label: "Aircraft Equipped with TPE 331 Engines" },
  { figure: "On-Site", label: "On-Site Technical Services Available" },
] as const;

export const CREDENTIALS = [
  {
    title: "40+ years in aviation",
    text: "Long practical experience with aircraft and the people who operate them, brought to each technical question.",
  },
  {
    title: "FAA A&P certificate",
    text: "The Airframe and Powerplant certificate is held by the individual professional. It is not a repair-station certificate for the business.",
  },
  {
    title: "Embry-Riddle Aeronautical University",
    text: "A degree in Aircraft Maintenance from the Daytona Beach, Florida campus.",
  },
  {
    title: "25 years with turboprop engines",
    text: "Years spent building new turboprop engines and overhauling them.",
  },
  {
    title: "20 years on the TPE 331",
    text: "Specialized work on TPE 331 engines and the aircraft equipped with them.",
  },
] as const;

export const PHOTO_LIBRARY: Record<string, { src: string; alt: string }> = {
  hero: {
    src: "/media/hero-aircraft.jpg",
    alt: "Twin turboprop aircraft parked on an airport ramp at sunset",
  },
  engine: {
    src: "/media/engine.jpg",
    alt: "Turboprop engine mounted on a maintenance stand in a hangar",
  },
  inspection: {
    src: "/media/inspection.jpg",
    alt: "Technician inspecting an installed turboprop engine with the cowling open",
  },
  cockpit: {
    src: "/media/cockpit.jpg",
    alt: "Turboprop cockpit panel showing engine torque and temperature instruments",
  },
  hangar: {
    src: "/media/hangar.jpg",
    alt: "Twin turboprop in a hangar with both engine cowlings open",
  },
  flight: {
    src: "/media/aircraft-flight.jpg",
    alt: "Twin turboprop aircraft in flight above a cloud layer",
  },
};

export const PHOTO_KEYS = Object.keys(PHOTO_LIBRARY);

export function resolvePhoto(key: string | null | undefined, fallback = "engine") {
  if (key && /^https:\/\/[^\s]+$/i.test(key)) {
    return { src: key, alt: "Aviation photograph supplied for this section" };
  }
  return PHOTO_LIBRARY[key ?? ""] ?? PHOTO_LIBRARY[fallback] ?? PHOTO_LIBRARY.engine;
}

export function telHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `tel:+${digits}`;
  return `tel:+${digits}`;
}

export function schemaPhone(phone: string) {
  return telHref(phone).replace("tel:", "");
}

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${OFFICIAL_ORIGIN}${crumb.path === "/" ? "" : crumb.path}`,
    })),
  };
}

export function pageHead(opts: {
  title: string;
  description: string;
  path: string;
  schemas?: Record<string, unknown>[];
  noindex?: boolean;
  verification?: { gsc?: string; bing?: string };
}) {
  const url = `${OFFICIAL_ORIGIN}${opts.path === "/" ? "/" : opts.path}`;
  const meta: Array<Record<string, string>> = [
    { title: opts.title },
    { name: "description", content: opts.description },
    { name: "robots", content: opts.noindex ? "noindex, nofollow" : "index, follow" },
  ];
  if (opts.verification?.gsc && /^[A-Za-z0-9_-]{8,100}$/.test(opts.verification.gsc)) {
    meta.push({ name: "google-site-verification", content: opts.verification.gsc });
  }
  if (opts.verification?.bing && /^[A-Za-z0-9]{8,100}$/.test(opts.verification.bing)) {
    meta.push({ name: "msvalidate.01", content: opts.verification.bing });
  }
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    scripts: (opts.schemas ?? []).map((schema) => ({
      type: "application/ld+json",
      children: JSON.stringify(schema),
    })),
  };
}

export function organizationSchema(business: Business) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: business.name,
    alternateName: business.title,
    url: OFFICIAL_ORIGIN,
    email: business.email,
    telephone: schemaPhone(business.phone),
    image: `${OFFICIAL_ORIGIN}/media/hero-aircraft.jpg`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Sebastian",
      addressRegion: "FL",
      addressCountry: "US",
    },
    areaServed: ["United States", "Europe"],
    description:
      "Technical consultation for TPE 331 turboprop engines and aircraft equipped with those engines. Based in Sebastian, Florida, with remote consultation available internationally.",
  };
}

export const METHODS = ["On-site", "Remote", "Either"] as const;

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
] as const;

export function mergeRecord<T extends Record<string, unknown>>(fallback: T, raw: unknown): T {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fallback;
  return { ...fallback, ...(raw as Partial<T>) };
}
