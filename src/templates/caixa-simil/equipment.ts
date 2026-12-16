/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Estado estruturado e regras do controle de equipamentos.
 * O catálogo e a regra de exclusividade são compartilhados com domains.ts.
 */

import {
  normalizeSimilEquipmentSelection,
  similEquipmentOptions,
} from "./domains";
import type { SimilFormState } from "./types";

export const equipmentOptions = similEquipmentOptions;

export type EquipmentOption = (typeof equipmentOptions)[number];

export interface EquipmentState {
  readonly selected: readonly EquipmentOption[];
}

const AUXILIARY_STATE_KEY = "_equipamentos";
const OUTPUT_FIELD_ID = "equipamentos";
const NONE_OPTION: EquipmentOption = "Não Possui Equipamentos";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEquipmentOption(value: string): value is EquipmentOption {
  return (equipmentOptions as readonly string[]).includes(value);
}

function normalizeOptions(values: readonly string[]): readonly EquipmentOption[] {
  return normalizeSimilEquipmentSelection(values).filter(isEquipmentOption);
}

/**
 * Converte o campo textual legado em opções selecionadas.
 * O HTML original armazenava a seleção como uma lista separada por vírgulas.
 * A busca por inclusão também preserva o comportamento do HTML em dados
 * intermediários que possam não estar perfeitamente delimitados.
 */
function readLegacyEquipmentText(value: unknown): EquipmentState {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return { selected: [] };

  const selected = equipmentOptions.filter((option) => text.includes(option));
  return { selected: normalizeOptions(selected) };
}

/** Normaliza um estado auxiliar já existente. */
export function normalizeEquipmentState(value: unknown): EquipmentState {
  if (Array.isArray(value)) {
    const selected = value.filter(
      (item): item is string => typeof item === "string" && isEquipmentOption(item),
    );
    return { selected: normalizeOptions(selected) };
  }

  if (isRecord(value) && Array.isArray(value.selected)) {
    const selected = value.selected.filter(
      (item): item is string => typeof item === "string" && isEquipmentOption(item),
    );
    return { selected: normalizeOptions(selected) };
  }

  return { selected: [] };
}

/** Recupera a seleção atual ou migra automaticamente o texto legado. */
export function getEquipmentState(state: SimilFormState): EquipmentState {
  const auxiliary = state[AUXILIARY_STATE_KEY];
  if (auxiliary !== undefined) {
    return normalizeEquipmentState(auxiliary);
  }

  return readLegacyEquipmentText(state[OUTPUT_FIELD_ID]);
}

/** Gera a representação textual na ordem original do catálogo. */
export function formatEquipmentText(value: EquipmentState): string {
  const selected = new Set(normalizeOptions(value.selected));
  return equipmentOptions.filter((option) => selected.has(option)).join(", ");
}

function withEquipmentState(
  state: SimilFormState,
  equipment: EquipmentState,
): SimilFormState {
  const selected = normalizeOptions(equipment.selected);
  return {
    ...state,
    [AUXILIARY_STATE_KEY]: [...selected],
    [OUTPUT_FIELD_ID]: formatEquipmentText({ selected }),
  };
}

/** Define a seleção completa, removendo itens que não pertençam ao catálogo. */
export function setEquipmentSelection(
  state: SimilFormState,
  selected: readonly string[],
): SimilFormState {
  const valid = selected.filter(isEquipmentOption);
  return withEquipmentState(state, { selected: normalizeOptions(valid) });
}

/** Marca ou desmarca uma opção, respeitando a exclusividade de "Não Possui". */
export function toggleEquipment(
  state: SimilFormState,
  option: EquipmentOption,
  checked: boolean,
): SimilFormState {
  const current = new Set(getEquipmentState(state).selected);

  if (option === NONE_OPTION && checked) {
    return withEquipmentState(state, { selected: [NONE_OPTION] });
  }

  if (checked) {
    current.delete(NONE_OPTION);
    current.add(option);
  } else {
    current.delete(option);
  }

  return withEquipmentState(state, { selected: [...current] });
}

/** Seleciona todos os equipamentos, exceto a opção exclusiva "Não Possui". */
export function selectAllEquipments(state: SimilFormState): SimilFormState {
  return withEquipmentState(state, {
    selected: equipmentOptions.filter((option) => option !== NONE_OPTION),
  });
}

/** Remove todas as seleções. */
export function clearEquipments(state: SimilFormState): SimilFormState {
  return withEquipmentState(state, { selected: [] });
}

/** Verifica se uma opção está selecionada. */
export function isEquipmentSelected(
  value: EquipmentState,
  option: EquipmentOption,
): boolean {
  return value.selected.includes(option);
}

/** Quantidade de opções atualmente selecionadas. */
export function getEquipmentSelectionCount(value: EquipmentState): number {
  return normalizeOptions(value.selected).length;
}
