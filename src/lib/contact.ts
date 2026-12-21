import { isServiceId, type ServiceId } from "./site";

export interface ContactValues {
  nombre: string;
  email: string;
  mensaje: string;
}

export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

export interface ContactErrorCopy {
  nameRequired: string;
  nameMin: string;
  emailRequired: string;
  emailInvalid: string;
  messageRequired: string;
  messageMin: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Same rules as the API. Keys follow the form order, so the first one takes focus. */
export function validateContact(values: ContactValues, copy: ContactErrorCopy): ContactErrors {
  const nombre = values.nombre.trim();
  const email = values.email.trim();
  const mensaje = values.mensaje.trim();
  const errors: ContactErrors = {};
  if (!nombre) errors.nombre = copy.nameRequired;
  else if (nombre.length < 2) errors.nombre = copy.nameMin;
  if (!email) errors.email = copy.emailRequired;
  else if (!EMAIL.test(email)) errors.email = copy.emailInvalid;
  if (!mensaje) errors.mensaje = copy.messageRequired;
  else if (mensaje.length < 10) errors.mensaje = copy.messageMin;
  return errors;
}

export interface PrefillOptions {
  projects: Record<string, string>;
  services: Partial<Record<ServiceId, string>>;
  projectTemplate: string;
  serviceTemplate: string;
}

/** Only known slugs and services are used, so a link cannot put arbitrary text in the message. */
export function contactPrefill(search: string, options: PrefillOptions): { servicio?: ServiceId; mensaje?: string } {
  const params = new URLSearchParams(search);
  const rawService = params.get("servicio") ?? "";
  const servicio = isServiceId(rawService) ? rawService : undefined;
  const slug = params.get("proyecto") ?? "";
  const project = Object.hasOwn(options.projects, slug) ? options.projects[slug] : undefined;
  const service = servicio && options.services[servicio];
  const mensaje = project
    ? options.projectTemplate.replace("{name}", project)
    : service
      ? options.serviceTemplate.replace("{name}", service)
      : undefined;
  return { ...(servicio ? { servicio } : {}), ...(mensaje ? { mensaje } : {}) };
}
