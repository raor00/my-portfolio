"use client";

import { useEffect, useRef, useState } from "react";
import type { Ui } from "@/i18n/ui";
import { eventAttrs, trackEvent } from "@/lib/analytics";
import { getAttribution, utmSlug } from "@/lib/attribution";
import {
  contactPrefill,
  validateContact,
  type ContactErrors,
  type ContactField,
  type PrefillOptions,
} from "@/lib/contact";
import { SERVICE_IDS } from "@/lib/site";

interface ContactFormProps {
  copy: Ui["contact"];
  serviceOptions: Ui["serviceOptions"];
  prefill: Pick<PrefillOptions, "projects" | "services">;
  email: string;
  emailLinkLabel: string;
}

type Status = "idle" | "sending" | "success" | "error" | "limited";

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ name, label, hint, error, children }: FieldProps) {
  return (
    <div className="min-w-0">
      <label className="field-label" htmlFor={name}>
        {label}
        {hint && <span className="muted font-normal"> ({hint.toLowerCase()})</span>}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

const readField = (form: HTMLFormElement, name: string) =>
  (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";

/** Inputs are uncontrolled: anything typed before hydration survives it. */
export function ContactForm({ copy, serviceOptions, prefill, email, emailLinkLabel }: ContactFormProps) {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [height, setHeight] = useState<number>();
  const [draft, setDraft] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const successTitle = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  // Read from the URL after mount: reading it during render would take the form out of the static HTML.
  useEffect(() => {
    const element = form.current;
    if (!element) return;
    const { servicio, mensaje } = contactPrefill(window.location.search, {
      ...prefill,
      projectTemplate: copy.projectPrefill,
      serviceTemplate: copy.servicePrefill,
    });
    const select = element.elements.namedItem("servicio") as HTMLSelectElement;
    const message = element.elements.namedItem("mensaje") as HTMLTextAreaElement;
    if (servicio && !select.value) select.value = servicio;
    if (mensaje && !message.value) message.value = mensaje;
  }, [copy, prefill]);

  useEffect(() => {
    if (status === "success") successTitle.current?.focus();
  }, [status]);

  function onInput(event: React.FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (errors[name as ContactField]) setErrors((current) => ({ ...current, [name]: undefined }));
    if (started.current || name === "website") return;
    started.current = true;
    trackEvent("contact_form_start", { servicio: readField(event.currentTarget, "servicio") || "sin_servicio" });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const data = Object.fromEntries(new FormData(element)) as Record<string, string>;
    const found = validateContact({ nombre: data.nombre, email: data.email, mensaje: data.mensaje }, copy.errors);
    setErrors(found);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      (element.elements.namedItem(firstInvalid) as HTMLElement).focus();
      return;
    }

    const servicio = data.servicio || "sin_servicio";
    const attribution = getAttribution();
    setStatus("sending");
    setDraft(data.mensaje);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, origen: attribution }),
      });
      if (!response.ok) {
        setStatus(response.status === 429 ? "limited" : "error");
        trackEvent("contact_submit_error", { servicio });
        return;
      }
      // Hold the panel at its current height so the page does not jump.
      setHeight(panel.current?.offsetHeight);
      started.current = false;
      setStatus("success");
      trackEvent("contact_submit_success", { servicio, utm_source: utmSlug(attribution.utm_source) });
    } catch {
      setStatus("error");
      trackEvent("contact_submit_error", { servicio });
    }
  }

  const invalid = (name: ContactField) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  const failure = status === "limited" ? copy.errors.rateLimited : status === "error" ? copy.errorTitle : "";
  const announcement =
    status === "sending" ? copy.sending : status === "success" ? copy.successTitle : failure;

  return (
    <div ref={panel} style={{ minHeight: height }}>
      <p className="sr-only" role="status">
        {announcement}
      </p>
      {status === "success" ? (
        <div>
          <h2 className="display-2" ref={successTitle} tabIndex={-1}>
            {copy.successTitle}
          </h2>
          <p className="prose muted mt-3">{copy.successDescription}</p>
          <button type="button" className="btn mt-6" onClick={() => setStatus("idle")}>
            {copy.sendAnother}
          </button>
        </div>
      ) : (
        // `post` keeps the fields out of the URL if someone submits before the script loads.
        <form ref={form} method="post" noValidate onSubmit={onSubmit} onInput={onInput} className="grid gap-5">
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="website">{copy.honeypotLabel}</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <Field name="nombre" label={copy.nameLabel} error={errors.nombre}>
            <input className="control" id="nombre" name="nombre" autoComplete="name" maxLength={80} required {...invalid("nombre")} />
          </Field>
          <Field name="email" label={copy.emailLabel} error={errors.email}>
            <input
              className="control"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={120}
              required
              {...invalid("email")}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="empresa" label={copy.companyLabel} hint={copy.optional}>
              <input className="control" id="empresa" name="empresa" autoComplete="organization" maxLength={80} />
            </Field>
            <Field name="servicio" label={copy.serviceLabel} hint={copy.optional}>
              <select className="control" id="servicio" name="servicio" defaultValue="">
                <option value="">{copy.servicePlaceholder}</option>
                {SERVICE_IDS.map((id) => (
                  <option key={id} value={id}>
                    {serviceOptions[id]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field name="mensaje" label={copy.messageLabel} error={errors.mensaje}>
            <textarea
              className="control"
              id="mensaje"
              name="mensaje"
              rows={6}
              maxLength={2000}
              placeholder={copy.messagePlaceholder}
              required
              {...invalid("mensaje")}
            />
          </Field>

          {failure && (
            <div className="field-error">
              <p className="font-semibold">{failure}</p>
              <p>
                {copy.errorDescription}{" "}
                <a
                  className="inline-link"
                  href={`mailto:${email}?body=${encodeURIComponent(draft)}`}
                  aria-label={`${emailLinkLabel}: ${email}`}
                  {...eventAttrs("email_click", "contact_error")}
                >
                  {email}
                </a>
              </p>
            </div>
          )}

          <button type="submit" className="btn justify-self-start" disabled={status === "sending"}>
            {status === "sending" ? copy.sending : copy.submit}
          </button>
        </form>
      )}
    </div>
  );
}
