import { useState } from "react";
import { Star } from "lucide-react";
import { METHODS } from "@/lib/content";
import { submitEnquiry, submitReview } from "@/lib/site.functions";

type EnquiryProps = {
  services: string[];
  defaultService?: string;
  defaultMethod?: string;
  id?: string;
};

export function EnquiryForm({ services, defaultService = "", defaultMethod = "", id = "enquiry" }: EnquiryProps) {
  const [startedAt] = useState(() => Date.now());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const options = services.length ? services : ["TPE 331 technical consultation"];

  if (done) {
    return (
      <p className="border border-line bg-paper px-5 py-6 text-ink" role="status">
        Your enquiry has been received and saved. TPE 331 CONSULTING will use the details you provided to respond.
        The saved enquiry is the record of your request.
      </p>
    );
  }

  return (
    <form
      id={id}
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError("");
        void submitEnquiry({
          data: {
            fullName: String(form.get("fullName") ?? ""),
            email: String(form.get("email") ?? ""),
            phone: String(form.get("phone") ?? ""),
            company: String(form.get("company") ?? ""),
            aircraftType: String(form.get("aircraftType") ?? ""),
            aircraftLocation: String(form.get("aircraftLocation") ?? ""),
            serviceRequired: String(form.get("serviceRequired") ?? ""),
            consultationMethod: String(form.get("consultationMethod") ?? ""),
            message: String(form.get("message") ?? ""),
            companyWebsite: String(form.get("companyWebsite") ?? ""),
            startedAt,
          },
        })
          .then((result) => {
            if (!result.ok) setError(result.error);
            else setDone(true);
          })
          .catch(() => setError("The enquiry could not be saved. Please try again or call."))
          .finally(() => setPending(false));
      }}
    >
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Full name" name="fullName" required autoComplete="name" />
        <Field label="Email address" name="email" type="email" required autoComplete="email" />
        <Field label="Phone number" name="phone" type="tel" required autoComplete="tel" />
        <Field label="Company name (optional)" name="company" autoComplete="organization" />
        <Field label="Aircraft type" name="aircraftType" required />
        <Field label="Aircraft location" name="aircraftLocation" required />
      </div>
      <label className="grid gap-2 text-sm font-semibold text-navy">
        Service required
        <select className="field font-normal" name="serviceRequired" required defaultValue={defaultService}>
          <option value="">Select a service</option>
          {options.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold text-navy">Preferred consultation method</legend>
        <div className="flex flex-wrap gap-3">
          {METHODS.map((method) => (
            <label key={method} className="flex min-h-11 items-center gap-2 text-sm">
              <input type="radio" name="consultationMethod" value={method} required defaultChecked={method === defaultMethod} />
              {method}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-sm font-semibold text-navy">
        Message
        <textarea className="field min-h-36 font-normal" name="message" required minLength={10} />
      </label>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn btn-navy w-full md:w-auto" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Submit enquiry"}
      </button>
    </form>
  );
}

export function ReviewForm({ services }: { services: string[] }) {
  const [startedAt] = useState(() => Date.now());
  const [rating, setRating] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="border border-line bg-paper px-5 py-6" role="status">
        Thank you. Your review is waiting for approval and is not public yet. Only reviews that staff approve are
        published.
      </p>
    );
  }

  return (
    <form
      id="share"
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError("");
        void submitReview({
          data: {
            customerName: String(form.get("customerName") ?? ""),
            email: String(form.get("email") ?? ""),
            companyName: String(form.get("companyName") ?? ""),
            aircraftType: String(form.get("aircraftType") ?? ""),
            serviceReceived: String(form.get("serviceReceived") ?? ""),
            body: String(form.get("body") ?? ""),
            rating,
            companyWebsite: String(form.get("companyWebsite") ?? ""),
            startedAt,
          },
        })
          .then((result) => {
            if (!result.ok) setError(result.error);
            else setDone(true);
          })
          .catch(() => setError("The review could not be saved. Please try again."))
          .finally(() => setPending(false));
      }}
    >
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Your name" name="customerName" required autoComplete="name" />
        <Field label="Email (not published)" name="email" type="email" required autoComplete="email" />
        <Field label="Company name (optional)" name="companyName" />
        <Field label="Aircraft type (optional)" name="aircraftType" />
      </div>
      <label className="grid gap-2 text-sm font-semibold text-navy">
        Service received
        <select className="field font-normal" name="serviceReceived" required defaultValue="">
          <option value="">Select a service</option>
          {services.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
      </label>
      <div>
        <p className="text-sm font-semibold text-navy">Star rating</p>
        <div className="mt-2 flex gap-1">
          {Array.from({ length: 5 }, (_, index) => {
            const value = index + 1;
            return (
              <button
                key={value}
                type="button"
                className="grid h-11 w-11 place-items-center text-gold"
                aria-label={`${value} star${value > 1 ? "s" : ""}`}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
              >
                <Star size={22} fill={value <= rating ? "currentColor" : "none"} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
      <label className="grid gap-2 text-sm font-semibold text-navy">
        Written review
        <textarea className="field min-h-36 font-normal" name="body" required minLength={20} />
      </label>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn btn-navy w-full md:w-auto" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Share your experience"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-navy">
      {label}
      <input className="field font-normal" name={name} type={type} required={required} autoComplete={autoComplete} />
    </label>
  );
}
