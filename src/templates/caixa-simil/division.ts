/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Estado estruturado e regras do controle de Divisão Interna.
 * A lista e a composição textual preservam a ordem do HTML de referência.
 */

import type { JsonValue, SimilFormState } from "./types";

export const divisionRooms = [
  "Área(s) de Serviço",
  "Área(s) de Serviço Descoberta(s)",
  "Banheiro(s) Privativo(s)",
  "Banheiro(s) Privativo(s) de Empregada",
  "Banheiro(s) de Serviço",
  "Banheiro(s) Social(ais)",
  "Closet(s)",
  "Copa(s)",
  "Copa(s)/Cozinha(s) Conjugada(s)",
  "Cozinha(s)",
  "Cozinha(s)/Área(s) de Serviço Conjugada(s)",
  "Cozinha(s) Americana(s)",
  "Despensa(s)/Depósito(s)",
  "Escritório(s)/Gabinete(s)",
  "Hall(s)/Circulação",
  "Lavabo(s)",
  "Mezanino(s)",
  "Quarto(s)",
  "Quarto(s) de Empregada",
  "Sacada(s)/Varanda(s)",
  "Sala(s)",
  "Terraço(s)",
] as const;

export type DivisionRoom = (typeof divisionRooms)[number];

export interface DivisionState {
  /** Quantidade informada para cada ambiente. Ambientes omitidos equivalem a zero. */
  readonly quantidades: Readonly<Partial<Record<DivisionRoom, number>>>;
  /** Texto livre informado em "Outros Compartimentos". */
  readonly outros: string;
}

export type DivisionValidationErrors = Readonly<Record<string, string>>;

export type DivisionUpdateResult =
  | { readonly ok: true; readonly state: SimilFormState }
  | { readonly ok: false; readonly errors: DivisionValidationErrors };

const AUXILIARY_STATE_KEY = "_divisaoInterna";
const OUTPUT_FIELD_ID = "divisao";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDivisionRoom(value: string): value is DivisionRoom {
  return (divisionRooms as readonly string[]).includes(value);
}

function parseNonNegativeInteger(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
  }

  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw) return 0;
  if (!/^\d+$/.test(raw)) return null;

  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function readLegacyDivisionText(value: unknown): DivisionState {
  const quantidades: Partial<Record<DivisionRoom, number>> = {};
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return { quantidades, outros: "" };

  const remaining: string[] = [];
  for (const part of text.split(/,\s*/)) {
    const match = part.match(/^(\d+)\s+(.+)$/);
    if (match && isDivisionRoom(match[2])) {
      const quantity = parseNonNegativeInteger(match[1]);
      if (quantity !== null && quantity > 0) {
        quantidades[match[2]] = quantity;
      }
    } else if (part) {
      remaining.push(part);
    }
  }

  return { quantidades, outros: remaining.join(", ") };
}

/**
 * Normaliza tanto o estado auxiliar atual quanto o formato textual legado.
 * Também aceita, para compatibilidade, o formato antigo de mapa direto
 * { "Sala(s)": 2 } que pode existir em rascunhos intermediários.
 */
export function normalizeDivisionState(value: unknown): DivisionState {
  const quantidades: Partial<Record<DivisionRoom, number>> = {};
  if (!isRecord(value)) return { quantidades, outros: "" };

  const nestedQuantities = isRecord(value.quantidades)
    ? value.quantidades
    : value;

  for (const room of divisionRooms) {
    const parsed = parseNonNegativeInteger(nestedQuantities[room]);
    if (parsed !== null && parsed > 0) quantidades[room] = parsed;
  }

  const outros = typeof value.outros === "string" ? value.outros : "";
  return { quantidades, outros };
}

/** Recupera a divisão interna estruturada ou migra o texto de laudos antigos. */
export function getDivisionState(state: SimilFormState): DivisionState {
  const auxiliary = state[AUXILIARY_STATE_KEY];
  if (isRecord(auxiliary)) return normalizeDivisionState(auxiliary);
  return readLegacyDivisionText(state[OUTPUT_FIELD_ID]);
}

/** Compõe o campo textual na ordem original do catálogo. */
export function formatDivisionText(value: DivisionState): string {
  const parts: string[] = [];

  for (const room of divisionRooms) {
    const quantity = value.quantidades[room] ?? 0;
    if (Number.isSafeInteger(quantity) && quantity > 0) {
      parts.push(`${quantity} ${room}`);
    }
  }

  const outros = value.outros.trim();
  if (outros) parts.push(outros);

  return parts.join(", ");
}

function withDivisionState(
  state: SimilFormState,
  division: DivisionState,
): SimilFormState {
  const quantidades: Partial<Record<DivisionRoom, number>> = {};
  for (const room of divisionRooms) {
    const quantity = division.quantidades[room];
    if (quantity !== undefined && quantity > 0) {
      quantidades[room] = quantity;
    }
  }

  const auxiliary = {
    quantidades,
    outros: division.outros,
  } satisfies JsonValue;

  return {
    ...state,
    [AUXILIARY_STATE_KEY]: auxiliary,
    [OUTPUT_FIELD_ID]: formatDivisionText({ quantidades, outros: division.outros }),
  };
}

/** Altera a quantidade de um ambiente, sem mutar o estado recebido. */
export function setDivisionQuantity(
  state: SimilFormState,
  room: DivisionRoom,
  value: unknown,
): DivisionUpdateResult {
  const quantity = parseNonNegativeInteger(value);
  if (quantity === null) {
    return {
      ok: false,
      errors: { [room]: "Informe uma quantidade inteira não negativa." },
    };
  }

  const current = getDivisionState(state);
  const quantidades = { ...current.quantidades };
  if (quantity === 0) delete quantidades[room];
  else quantidades[room] = quantity;

  return {
    ok: true,
    state: withDivisionState(state, { quantidades, outros: current.outros }),
  };
}

/** Atualiza o campo livre "Outros Compartimentos". */
export function setOtherDivisionText(
  state: SimilFormState,
  value: string,
): SimilFormState {
  const current = getDivisionState(state);
  return withDivisionState(state, {
    quantidades: current.quantidades,
    outros: value,
  });
}

/** Limpa todas as quantidades e o texto de outros compartimentos. */
export function clearDivision(state: SimilFormState): SimilFormState {
  return withDivisionState(state, { quantidades: {}, outros: "" });
}

/** Quantidade total de ambientes cadastrados, somando os quantitativos. */
export function getDivisionRoomCount(value: DivisionState): number {
  return divisionRooms.reduce(
    (total, room) => total + (value.quantidades[room] ?? 0),
    0,
  );
}

/** Quantidade de tipos de ambiente com valor maior que zero. */
export function getDistinctDivisionRoomCount(value: DivisionState): number {
  return divisionRooms.filter((room) => (value.quantidades[room] ?? 0) > 0)
    .length;
}
