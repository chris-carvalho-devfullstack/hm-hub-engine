/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Estado, validação e apresentação das coordenadas geográficas.
 * Os identificadores DMS e os campos legados lat/lon são preservados.
 */

import { calculateSimilValues } from "./calculations";
import type { JsonValue, SimilFormState } from "./types";

export type CoordinateAxis = "latitude" | "longitude";
export type CoordinateComponent = "degrees" | "minutes" | "seconds";
export type LatitudeHemisphere = "Sul" | "Norte";
export type CoordinateFieldId =
  | "latHem"
  | "latGraus"
  | "latMin"
  | "latSeg"
  | "lonGraus"
  | "lonMin"
  | "lonSeg"
  | "datum";

export interface CoordinateAxisState {
  readonly degrees: string;
  readonly minutes: string;
  readonly seconds: string;
}

export interface SimilCoordinateState {
  readonly latitude: CoordinateAxisState & {
    readonly hemisphere: LatitudeHemisphere;
  };
  /** O template SIMIL identifica expressamente a longitude como Oeste. */
  readonly longitude: CoordinateAxisState & {
    readonly direction: "Oeste";
  };
  readonly datum: string;
}

export interface CoordinateValidationErrors {
  readonly latitude?: string;
  readonly longitude?: string;
}

const AUXILIARY_STATE_KEY = "_coordinates";
const DEFAULT_DATUM = "WGS84";
const DEFAULT_HEMISPHERE: LatitudeHemisphere = "Sul";

const FIELD_IDS = {
  latitude: {
    degrees: "latGraus",
    minutes: "latMin",
    seconds: "latSeg",
  },
  longitude: {
    degrees: "lonGraus",
    minutes: "lonMin",
    seconds: "lonSeg",
  },
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toInputString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function readAuxiliaryAxis(
  auxiliary: unknown,
  axis: CoordinateAxis,
): CoordinateAxisState {
  if (!isRecord(auxiliary)) {
    return { degrees: "", minutes: "", seconds: "" };
  }

  const rawAxis = auxiliary[axis];
  if (!isRecord(rawAxis)) {
    return { degrees: "", minutes: "", seconds: "" };
  }

  return {
    degrees: toInputString(rawAxis.degrees),
    minutes: toInputString(rawAxis.minutes),
    seconds: toInputString(rawAxis.seconds),
  };
}

function hasCanonicalValue(state: SimilFormState, fieldId: string): boolean {
  return Object.prototype.hasOwnProperty.call(state, fieldId);
}

function readAxis(
  state: SimilFormState,
  axis: CoordinateAxis,
  auxiliary: unknown,
): CoordinateAxisState {
  const ids = FIELD_IDS[axis];
  const fallback = readAuxiliaryAxis(auxiliary, axis);
  const read = (fieldId: string, fallbackValue: string): string =>
    hasCanonicalValue(state, fieldId)
      ? toInputString(state[fieldId])
      : fallbackValue;

  return {
    degrees: read(ids.degrees, fallback.degrees),
    minutes: read(ids.minutes, fallback.minutes),
    seconds: read(ids.seconds, fallback.seconds),
  };
}

/** Normaliza o estado auxiliar de coordenadas sem descartar valores inválidos. */
export function normalizeCoordinateState(value: unknown): SimilCoordinateState {
  const source = isRecord(value) ? value : {};
  const latitude = isRecord(source.latitude) ? source.latitude : {};
  const longitude = isRecord(source.longitude) ? source.longitude : {};
  const hemisphere = latitude.hemisphere === "Norte" ? "Norte" : DEFAULT_HEMISPHERE;

  return {
    latitude: {
      hemisphere,
      degrees: toInputString(latitude.degrees),
      minutes: toInputString(latitude.minutes),
      seconds: toInputString(latitude.seconds),
    },
    longitude: {
      direction: "Oeste",
      degrees: toInputString(longitude.degrees),
      minutes: toInputString(longitude.minutes),
      seconds: toInputString(longitude.seconds),
    },
    datum: toInputString(source.datum) || DEFAULT_DATUM,
  };
}

/**
 * Recupera os campos atuais do formulário. Os IDs canônicos têm precedência;
 * o estado auxiliar é usado para recuperar projetos que só o contenham.
 */
export function getCoordinateState(state: SimilFormState): SimilCoordinateState {
  const auxiliary = state[AUXILIARY_STATE_KEY];
  const fallback = normalizeCoordinateState(auxiliary);
  const latitude = readAxis(state, "latitude", auxiliary);
  const longitude = readAxis(state, "longitude", auxiliary);

  return {
    latitude: {
      ...latitude,
      hemisphere: state.latHem === "Norte"
        ? "Norte"
        : state.latHem === "Sul"
          ? "Sul"
          : fallback.latitude.hemisphere,
    },
    longitude: {
      ...longitude,
      direction: "Oeste",
    },
    datum: hasCanonicalValue(state, "datum")
      ? toInputString(state.datum) || DEFAULT_DATUM
      : fallback.datum,
  };
}

function toAuxiliaryState(value: SimilCoordinateState): JsonValue {
  return {
    latitude: {
      hemisphere: value.latitude.hemisphere,
      degrees: value.latitude.degrees,
      minutes: value.latitude.minutes,
      seconds: value.latitude.seconds,
    },
    longitude: {
      direction: "Oeste",
      degrees: value.longitude.degrees,
      minutes: value.longitude.minutes,
      seconds: value.longitude.seconds,
    },
    datum: value.datum,
  };
}

/** Persiste coordenadas nos campos SIMIL e no estado auxiliar de recuperação. */
export function setCoordinateState(
  state: SimilFormState,
  value: SimilCoordinateState,
): SimilFormState {
  const normalized = normalizeCoordinateState(value);
  const next: SimilFormState = {
    ...state,
    latHem: normalized.latitude.hemisphere,
    latGraus: normalized.latitude.degrees,
    latMin: normalized.latitude.minutes,
    latSeg: normalized.latitude.seconds,
    lonGraus: normalized.longitude.degrees,
    lonMin: normalized.longitude.minutes,
    lonSeg: normalized.longitude.seconds,
    datum: normalized.datum,
    [AUXILIARY_STATE_KEY]: toAuxiliaryState(normalized),
  };

  // Mantém lat/lon como campos legados de compatibilidade, sem fórmula duplicada.
  return { ...next, ...calculateSimilValues(next) };
}

/** Atualiza um componente DMS ou um dos metadados das coordenadas. */
export function updateCoordinateField(
  state: SimilFormState,
  fieldId: CoordinateFieldId,
  value: string,
): SimilFormState {
  const current = getCoordinateState(state);
  const cleanValue = value.trim();

  if (fieldId === "latHem") {
    return setCoordinateState(state, {
      ...current,
      latitude: {
        ...current.latitude,
        hemisphere: cleanValue === "Norte" ? "Norte" : "Sul",
      },
    });
  }

  if (fieldId === "datum") {
    return setCoordinateState(state, {
      ...current,
      datum: cleanValue || DEFAULT_DATUM,
    });
  }

  const axis: CoordinateAxis = fieldId.startsWith("lat") ? "latitude" : "longitude";
  const component: CoordinateComponent = fieldId.endsWith("Graus")
    ? "degrees"
    : fieldId.endsWith("Min")
      ? "minutes"
      : "seconds";

  return setCoordinateState(state, {
    ...current,
    [axis]: {
      ...current[axis],
      [component]: cleanValue,
    },
  });
}

/** Limpa os três componentes de latitude ou longitude. */
export function clearCoordinateAxis(
  state: SimilFormState,
  axis: CoordinateAxis,
): SimilFormState {
  const current = getCoordinateState(state);
  return setCoordinateState(state, {
    ...current,
    [axis]: { ...current[axis], degrees: "", minutes: "", seconds: "" },
  });
}

function parseCoordinateNumber(value: string): number | null {
  if (!value.trim()) return null;
  const normalized = value.includes(",")
    ? value.replace(/\./g, "").replace(",", ".")
    : value;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function validateAxis(
  value: CoordinateAxisState,
  maximumDegrees: number,
): string | undefined {
  const parts = [value.degrees, value.minutes, value.seconds];
  if (parts.every((part) => part.trim() === "")) return undefined;
  if (parts.some((part) => part.trim() === "")) {
    return "Preencha graus, minutos e segundos ou deixe os três campos vazios.";
  }

  const degrees = parseCoordinateNumber(value.degrees);
  const minutes = parseCoordinateNumber(value.minutes);
  const seconds = parseCoordinateNumber(value.seconds);
  if (degrees === null || minutes === null || seconds === null) {
    return "Informe valores numéricos não negativos.";
  }
  if (!Number.isInteger(degrees) || degrees > maximumDegrees) {
    return `Os graus devem ser um número inteiro entre 0 e ${maximumDegrees}.`;
  }
  if (!Number.isInteger(minutes) || minutes >= 60) {
    return "Os minutos devem ser um número inteiro entre 0 e 59.";
  }
  if (seconds >= 60) {
    return "Os segundos devem ser um valor entre 0 e 60, exclusive.";
  }
  if (degrees === maximumDegrees && (minutes > 0 || seconds > 0)) {
    return `Em ${maximumDegrees} graus, minutos e segundos devem ser zero.`;
  }
  return undefined;
}

/** Valida faixas DMS; coordenadas totalmente vazias são permitidas. */
export function validateCoordinateState(
  value: SimilCoordinateState,
): CoordinateValidationErrors {
  const latitude = validateAxis(value.latitude, 90);
  const longitude = validateAxis(value.longitude, 180);
  return {
    ...(latitude ? { latitude } : {}),
    ...(longitude ? { longitude } : {}),
  };
}

/** Formata um componente como no bloco de coordenadas do HTML SIMIL. */
export function formatCoordinatePart(
  rawValue: string,
  component: CoordinateComponent,
): string {
  const raw = rawValue.trim();
  if (!raw) return "";
  const cleaned = raw.replace(/[º°'"]/g, "").trim();
  if (!cleaned) return "";
  if (component === "seconds") {
    const normalized = cleaned.replace(/\./g, ",").replace(/,(?=.*?,)/g, "");
    return `${normalized}"`;
  }
  return `${cleaned}${component === "degrees" ? "º" : "'"}`;
}

/** Obtém latitude e longitude decimais calculadas pelo motor central. */
export function getDecimalCoordinates(
  state: SimilFormState,
): { readonly latitude: string; readonly longitude: string } {
  const calculated = calculateSimilValues(state);
  return {
    latitude: typeof calculated.lat === "string" ? calculated.lat : "",
    longitude: typeof calculated.lon === "string" ? calculated.lon : "",
  };
}

/** Rótulo para exibição no documento SIMIL (Latitude Sul/Norte e Longitude Oeste). */
export function formatCoordinateSummary(value: SimilCoordinateState): string {
  const latitude = value.latitude;
  const longitude = value.longitude;
  const latitudeParts = [
    formatCoordinatePart(latitude.degrees, "degrees"),
    formatCoordinatePart(latitude.minutes, "minutes"),
    formatCoordinatePart(latitude.seconds, "seconds"),
  ].filter(Boolean).join(" ");
  const longitudeParts = [
    formatCoordinatePart(longitude.degrees, "degrees"),
    formatCoordinatePart(longitude.minutes, "minutes"),
    formatCoordinatePart(longitude.seconds, "seconds"),
  ].filter(Boolean).join(" ");

  return [
    latitudeParts ? `Latitude ${latitude.hemisphere}: ${latitudeParts}` : "",
    longitudeParts ? `Longitude Oeste: ${longitudeParts}` : "",
    value.datum ? `Datum: ${value.datum}` : "",
  ].filter(Boolean).join(" | ");
}
