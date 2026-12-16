/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Estado e regras dos controles estruturados de áreas, pavimentos e vagas.
 * Os identificadores dos campos e as relações entre entradas e totais
 * seguem a extensão UIC do HTML de referência.
 */

import type {
  AreaBreakdown,
  GarageBreakdown,
  PavementBreakdown,
  SimilFormState,
} from "./types";
import { calculateSimilValues } from "./calculations";

export type AreaControlId = "uic_area_av" | "uic_area_nav";
export type CountControlId = "uic_pavimentos" | "uic_vagas";

export interface AreaControlValues {
  readonly privative: string;
  readonly discontinuous: string;
  readonly common: string;
}

export interface PavementControlValues {
  readonly basements: string;
  readonly groundFloors: string;
  readonly mezzanines: string;
  readonly upperFloors: string;
  readonly otherFloors: string;
  readonly roofFloors: string;
}

export interface GarageControlValues {
  readonly covered: string;
  readonly uncovered: string;
}

export type ControlValidationErrors = Readonly<Record<string, string>>;

export type ControlUpdateResult =
  | { readonly ok: true; readonly state: SimilFormState }
  | { readonly ok: false; readonly errors: ControlValidationErrors };

interface AreaControlDefinition {
  readonly title: string;
  readonly auxiliaryStateKey: "_areasAverbadas" | "_areasNaoAverbadas";
  readonly totalFieldId: "ed_total_averbada" | "ed_total_nao_averbada";
  readonly fields: {
    readonly privative: "avPriv" | "navPriv";
    readonly discontinuous: "avDesc" | "navDesc";
    readonly common: "avCom" | "navCom";
  };
}

interface CountControlDefinition {
  readonly title: string;
  readonly auxiliaryStateKey: "_pavimentos" | "_vagas";
  readonly totalFieldId: "ed_total_pav" | "ed_total_vagas";
}

export const areaControlDefinitions = {
  uic_area_av: {
    title: "Áreas de Construção Averbadas (m²)",
    auxiliaryStateKey: "_areasAverbadas",
    totalFieldId: "ed_total_averbada",
    fields: {
      privative: "avPriv",
      discontinuous: "avDesc",
      common: "avCom",
    },
  },
  uic_area_nav: {
    title: "Áreas de Construção não Averbadas (m²)",
    auxiliaryStateKey: "_areasNaoAverbadas",
    totalFieldId: "ed_total_nao_averbada",
    fields: {
      privative: "navPriv",
      discontinuous: "navDesc",
      common: "navCom",
    },
  },
} as const satisfies Record<AreaControlId, AreaControlDefinition>;

export const countControlDefinitions = {
  uic_pavimentos: {
    title: "Pavimentos da Unidade",
    auxiliaryStateKey: "_pavimentos",
    totalFieldId: "ed_total_pav",
  },
  uic_vagas: {
    title: "Vagas de Garagem Definidas",
    auxiliaryStateKey: "_vagas",
    totalFieldId: "ed_total_vagas",
  },
} as const satisfies Record<CountControlId, CountControlDefinition>;

const pavementFieldIds = {
  basements: "ed_subsolos",
  groundFloors: "ed_terreos",
  mezzanines: "ed_mezaninos",
  upperFloors: "ed_sobrelojas",
  otherFloors: "ed_outros_pav",
  roofFloors: "ed_coberturas",
} as const;

const pavementLabels = {
  basements: "Nº Subsolos",
  groundFloors: "Nº Térreos",
  mezzanines: "Nº Mezanimos",
  upperFloors: "Nº Sobrelojas",
  otherFloors: "Nº Pav Outros",
  roofFloors: "Nº Coberturas",
} as const;

const garageFieldIds = {
  covered: "vagasCob",
  uncovered: "vagasDesc",
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasStoredField(state: SimilFormState, fieldId: string): boolean {
  return Object.prototype.hasOwnProperty.call(state, fieldId);
}

function rawString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

/**
 * Converte números decimais no padrão brasileiro ou internacional.
 * Sem vírgula, o ponto é interpretado como separador decimal, tal como no HTML.
 */
export function parseAreaNumber(value: unknown): number | null {
  const raw = rawString(value);
  if (!raw) return null;

  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw;
  const parsed = Number(normalized);

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

/** Valida quantidades inteiras não negativas, sem arredondamento implícito. */
export function parseCountNumber(value: unknown): number | null {
  const raw = rawString(value);
  if (!raw) return null;

  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

export function formatAreaValue(value: unknown): string {
  const parsed = parseAreaNumber(value);
  if (parsed === null) return "";

  return parsed.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCountValue(value: unknown): string {
  const parsed = parseCountNumber(value);
  return parsed === null ? "" : String(parsed);
}

function readAuxiliaryNumber(
  state: SimilFormState,
  auxiliaryKey: string,
  property: string,
): string {
  const auxiliary = state[auxiliaryKey];
  if (!isRecord(auxiliary)) return "";
  return rawString(auxiliary[property]);
}

function readCanonicalOrAuxiliary(
  state: SimilFormState,
  fieldId: string,
  auxiliaryKey: string,
  auxiliaryProperty: string,
): string {
  if (hasStoredField(state, fieldId)) return rawString(state[fieldId]);
  return readAuxiliaryNumber(state, auxiliaryKey, auxiliaryProperty);
}

/** Recupera os três componentes de uma categoria de área. */
export function getAreaControlValues(
  state: SimilFormState,
  controlId: AreaControlId,
): AreaControlValues {
  const definition = areaControlDefinitions[controlId];
  const fields = definition.fields;

  return {
    privative: readCanonicalOrAuxiliary(
      state,
      fields.privative,
      definition.auxiliaryStateKey,
      "privative",
    ),
    discontinuous: readCanonicalOrAuxiliary(
      state,
      fields.discontinuous,
      definition.auxiliaryStateKey,
      "discontinuous",
    ),
    common: readCanonicalOrAuxiliary(
      state,
      fields.common,
      definition.auxiliaryStateKey,
      "common",
    ),
  };
}

/** Recupera os seis quantitativos de pavimentos. */
export function getPavementControlValues(
  state: SimilFormState,
): PavementControlValues {
  const auxiliaryKey = countControlDefinitions.uic_pavimentos.auxiliaryStateKey;
  return {
    basements: readCanonicalOrAuxiliary(
      state,
      pavementFieldIds.basements,
      auxiliaryKey,
      "basements",
    ),
    groundFloors: readCanonicalOrAuxiliary(
      state,
      pavementFieldIds.groundFloors,
      auxiliaryKey,
      "groundFloors",
    ),
    mezzanines: readCanonicalOrAuxiliary(
      state,
      pavementFieldIds.mezzanines,
      auxiliaryKey,
      "mezzanines",
    ),
    upperFloors: readCanonicalOrAuxiliary(
      state,
      pavementFieldIds.upperFloors,
      auxiliaryKey,
      "upperFloors",
    ),
    otherFloors: readCanonicalOrAuxiliary(
      state,
      pavementFieldIds.otherFloors,
      auxiliaryKey,
      "otherFloors",
    ),
    roofFloors: readCanonicalOrAuxiliary(
      state,
      pavementFieldIds.roofFloors,
      auxiliaryKey,
      "roofFloors",
    ),
  };
}

/** Recupera as quantidades de vagas cobertas e descobertas. */
export function getGarageControlValues(
  state: SimilFormState,
): GarageControlValues {
  const auxiliaryKey = countControlDefinitions.uic_vagas.auxiliaryStateKey;
  return {
    covered: readCanonicalOrAuxiliary(
      state,
      garageFieldIds.covered,
      auxiliaryKey,
      "covered",
    ),
    uncovered: readCanonicalOrAuxiliary(
      state,
      garageFieldIds.uncovered,
      auxiliaryKey,
      "uncovered",
    ),
  };
}

function parseAreaControlInput(
  values: AreaControlValues,
): { readonly parsed: AreaBreakdown; readonly errors: ControlValidationErrors } {
  const keys = ["privative", "discontinuous", "common"] as const;
  const parsed: Record<(typeof keys)[number], number> = {
    privative: 0,
    discontinuous: 0,
    common: 0,
  };
  const errors: Record<string, string> = {};

  for (const key of keys) {
    const raw = rawString(values[key]);
    const number = parseAreaNumber(raw);
    if (raw && number === null) {
      errors[key] = "Informe uma área não negativa válida.";
    } else if (number !== null) {
      parsed[key] = number;
    }
  }

  return { parsed, errors };
}

/** Valida as três áreas sem alterar o estado. Campos vazios são permitidos. */
export function validateAreaControlValues(
  values: AreaControlValues,
): ControlValidationErrors {
  return parseAreaControlInput(values).errors;
}

function parsePavementControlInput(
  values: PavementControlValues,
): { readonly parsed: PavementBreakdown; readonly errors: ControlValidationErrors } {
  const keys = Object.keys(pavementFieldIds) as (keyof PavementControlValues)[];
  const parsed: Record<keyof PavementControlValues, number> = {
    basements: 0,
    groundFloors: 0,
    mezzanines: 0,
    upperFloors: 0,
    otherFloors: 0,
    roofFloors: 0,
  };
  const errors: Record<string, string> = {};

  for (const key of keys) {
    const raw = rawString(values[key]);
    const number = parseCountNumber(raw);
    if (raw && number === null) {
      errors[key] = "Informe um número inteiro não negativo.";
    } else if (number !== null) {
      parsed[key] = number;
    }
  }

  return { parsed, errors };
}

/** Valida os seis quantitativos, exigindo números inteiros não negativos. */
export function validatePavementControlValues(
  values: PavementControlValues,
): ControlValidationErrors {
  return parsePavementControlInput(values).errors;
}

function parseGarageControlInput(
  values: GarageControlValues,
): { readonly parsed: GarageBreakdown; readonly errors: ControlValidationErrors } {
  const parsed: Record<keyof GarageControlValues, number> = {
    covered: 0,
    uncovered: 0,
  };
  const errors: Record<string, string> = {};

  for (const key of ["covered", "uncovered"] as const) {
    const raw = rawString(values[key]);
    const number = parseCountNumber(raw);
    if (raw && number === null) {
      errors[key] = "Informe um número inteiro não negativo.";
    } else if (number !== null) {
      parsed[key] = number;
    }
  }

  return { parsed, errors };
}

/** Valida as quantidades de vagas cobertas e descobertas. */
export function validateGarageControlValues(
  values: GarageControlValues,
): ControlValidationErrors {
  return parseGarageControlInput(values).errors;
}

function withCalculatedValues(state: SimilFormState): SimilFormState {
  return { ...state, ...calculateSimilValues(state) };
}

/**
 * Aplica uma alteração de área sem mutar o estado recebido.
 * Campos auxiliares mantêm números; os campos históricos do SIMIL mantêm
 * strings para preservar compatibilidade com os laudos JSON existentes.
 */
export function applyAreaControlValues(
  state: SimilFormState,
  controlId: AreaControlId,
  values: AreaControlValues,
): ControlUpdateResult {
  const definition = areaControlDefinitions[controlId];
  const { parsed, errors } = parseAreaControlInput(values);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const next: SimilFormState = {
    ...state,
    [definition.fields.privative]: values.privative.trim()
      ? parsed.privative.toFixed(2)
      : "",
    [definition.fields.discontinuous]: values.discontinuous.trim()
      ? parsed.discontinuous.toFixed(2)
      : "",
    [definition.fields.common]: values.common.trim()
      ? parsed.common.toFixed(2)
      : "",
    [definition.auxiliaryStateKey]: {
      privative: parsed.privative,
      discontinuous: parsed.discontinuous,
      common: parsed.common,
    },
  };

  return { ok: true, state: withCalculatedValues(next) };
}

/**
 * Aplica os seis quantitativos de pavimentos e atualiza o total calculado.
 * Valores vazios são preservados como string vazia nos campos históricos.
 */
export function applyPavementControlValues(
  state: SimilFormState,
  values: PavementControlValues,
): ControlUpdateResult {
  const { parsed, errors } = parsePavementControlInput(values);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const next: SimilFormState = {
    ...state,
    [pavementFieldIds.basements]: values.basements.trim()
      ? String(parsed.basements)
      : "",
    [pavementFieldIds.groundFloors]: values.groundFloors.trim()
      ? String(parsed.groundFloors)
      : "",
    [pavementFieldIds.mezzanines]: values.mezzanines.trim()
      ? String(parsed.mezzanines)
      : "",
    [pavementFieldIds.upperFloors]: values.upperFloors.trim()
      ? String(parsed.upperFloors)
      : "",
    [pavementFieldIds.otherFloors]: values.otherFloors.trim()
      ? String(parsed.otherFloors)
      : "",
    [pavementFieldIds.roofFloors]: values.roofFloors.trim()
      ? String(parsed.roofFloors)
      : "",
    _pavimentos: {
      basements: parsed.basements,
      groundFloors: parsed.groundFloors,
      mezzanines: parsed.mezzanines,
      upperFloors: parsed.upperFloors,
      otherFloors: parsed.otherFloors,
      roofFloors: parsed.roofFloors,
    },
  };

  return { ok: true, state: withCalculatedValues(next) };
}

/**
 * Aplica as quantidades de vagas cobertas e descobertas e atualiza o total.
 * Os campos complementares vcLivre/vcBloq/vdLivre/vdBloq não são alterados.
 */
export function applyGarageControlValues(
  state: SimilFormState,
  values: GarageControlValues,
): ControlUpdateResult {
  const { parsed, errors } = parseGarageControlInput(values);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const next: SimilFormState = {
    ...state,
    [garageFieldIds.covered]: values.covered.trim()
      ? String(parsed.covered)
      : "",
    [garageFieldIds.uncovered]: values.uncovered.trim()
      ? String(parsed.uncovered)
      : "",
    _vagas: { covered: parsed.covered, uncovered: parsed.uncovered },
  };

  return { ok: true, state: withCalculatedValues(next) };
}

/** Total numérico do controle de área, ou null enquanto não houver entrada. */
export function getAreaControlTotal(
  state: SimilFormState,
  controlId: AreaControlId,
): number | null {
  const fieldId = areaControlDefinitions[controlId].totalFieldId;
  const calculated = calculateSimilValues(state);
  return parseAreaNumber(calculated[fieldId]);
}

/** Total inteiro do controle de contagem, ou null enquanto não houver entrada. */
export function getCountControlTotal(
  state: SimilFormState,
  controlId: CountControlId,
): number | null {
  const calculated = calculateSimilValues(state);
  const value = calculated[countControlDefinitions[controlId].totalFieldId];
  return parseCountNumber(value);
}

export function getPavementLabels(): typeof pavementLabels {
  return pavementLabels;
}

export function getPavementFieldIds(): typeof pavementFieldIds {
  return pavementFieldIds;
}

export function getGarageFieldIds(): typeof garageFieldIds {
  return garageFieldIds;
}
