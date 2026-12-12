export type LsmValidationStatus = "pending" | "validated" | "rejected";

export interface LsmCaptionTrack {
  /** Ruta del archivo WebVTT (mismo origen) o URL https. */
  src: string;
  /** Idioma del subtítulo (normalmente "es"). */
  lang: string;
  label: string;
}

export interface LsmVideo {
  src: string;
  poster?: string;
  captions: LsmCaptionTrack[];
}

export interface LsmSource {
  /** Persona, organización o proyecto que produjo/autorizó el material. */
  name: string;
  url?: string;
  /** Licencia o autorización de uso documentada. */
  license: string;
}

export interface LsmValidation {
  status: LsmValidationStatus;
  /** Quiénes revisaron el material (personas sordas usuarias de LSM, intérpretes, especialistas). */
  validatedBy: string[];
  /** Fecha ISO de la validación. */
  validatedAt?: string;
  /** Variante regional o comunidad, si aplica. */
  region?: string;
}

export interface LsmResource {
  id: string;
  category: string;
  /** Concepto en español que identifica el recurso. NO es una traducción automática. */
  title: string;
  /** Equivalente escrito que acompaña al video. */
  writtenEquivalent: string;
  description: string;
  context?: string;
  video: LsmVideo | null;
  source: LsmSource | null;
  validation: LsmValidation;
}

export interface LsmCategory {
  id: string;
  label: string;
}

export interface LsmCatalog {
  schemaVersion: 1;
  categories: LsmCategory[];
  resources: LsmResource[];
}
