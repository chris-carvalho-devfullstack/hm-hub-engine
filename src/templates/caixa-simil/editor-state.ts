/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Estado central do editor. Este módulo conecta as regras de domínio já
 * implementadas a um reducer puro, preparado para consumo por useReducer.
 * Arquivos de fotografia permanecem separados dos valores JSON do formulário.
 */

import { calculateSimilValues } from "./calculations";
import {
  applyAreaControlValues,
  applyGarageControlValues,
  applyPavementControlValues,
  type AreaControlId,
  type AreaControlValues,
  type GarageControlValues,
  type PavementControlValues,
} from "./areas";
import {
  clearDivision,
  setDivisionQuantity,
  setOtherDivisionText,
  type DivisionRoom,
} from "./division";
import {
  toggleEquipment,
  type EquipmentOption,
} from "./equipment";
import {
  getSimilMultiSelectState,
  toggleSimilMultiSelectOption,
  type SimilMultiSelectId,
} from "./multiselects";
import {
  buildCombinedDocumentsText,
  parseLegacyMatriculaState,
  toLegacyMatriculaFields,
  updateMatriculaField,
  type MatriculaFieldId,
} from "./matricula";
import {
  appendSimilPhotos,
  moveSimilPhoto,
  removeSimilPhoto,
  updateSimilPhotoCaption,
  type SimilPhotoAsset,
} from "./photos";
import {
  buildRequirementOutputs,
  formatDenialJustifications,
  normalizeDenialJustifications,
  normalizeRequirementsState,
  parseLegacyRequirementOutputs,
  updateDenialJustificationSelection,
  updateRequirementSelection,
} from "./requirements";
import {
  updateCoordinateField,
  type CoordinateFieldId,
} from "./coordinates";
import type {
  JsonValue,
  MatriculaState,
  RequirementsState,
  SimilFieldId,
  SimilFormState,
} from "./types";
import type { RequirementGroupId } from "./types";

export interface SimilEditorState {
  /** Campos do laudo e estados auxiliares serializáveis em JSON. */
  readonly values: SimilFormState;
  /** Arquivos e URLs de prévia mantidos fora do estado JSON do laudo. */
  readonly photos: readonly SimilPhotoAsset[];
  /** Erros dos controles especiais, identificados por campo/propriedade. */
  readonly validationErrors: Readonly<Record<string, string>>;
  /** Incrementado somente quando o conteúdo do laudo é alterado. */
  readonly revision: number;
}

export type SimilEditorAction =
  | {
      readonly type: "field/changed";
      readonly fieldId: SimilFieldId;
      readonly value: SimilFormState[SimilFieldId];
    }
  | {
      readonly type: "multiselect/toggled";
      readonly controlId: SimilMultiSelectId;
      readonly option: string;
      readonly checked: boolean;
    }
  | {
      readonly type: "requirements/toggled";
      readonly groupId: RequirementGroupId;
      readonly option: string;
      readonly checked: boolean;
    }
  | {
      readonly type: "denial-justification/toggled";
      readonly option: string;
      readonly checked: boolean;
    }
  | {
      readonly type: "coordinate/changed";
      readonly fieldId: CoordinateFieldId;
      readonly value: string;
    }
  | {
      readonly type: "matricula/changed";
      readonly fieldId: MatriculaFieldId;
      readonly value: string;
    }
  | {
      readonly type: "area/changed";
      readonly controlId: AreaControlId;
      readonly values: AreaControlValues;
    }
  | {
      readonly type: "pavements/changed";
      readonly values: PavementControlValues;
    }
  | {
      readonly type: "garage/changed";
      readonly values: GarageControlValues;
    }
  | {
      readonly type: "division/quantity-changed";
      readonly room: DivisionRoom;
      readonly value: string | number;
    }
  | {
      readonly type: "division/other-changed";
      readonly value: string;
    }
  | { readonly type: "division/cleared" }
  | {
      readonly type: "equipment/toggled";
      readonly option: EquipmentOption;
      readonly checked: boolean;
    }
  | {
      readonly type: "photos/added";
      readonly photos: readonly SimilPhotoAsset[];
    }
  | {
      readonly type: "photos/caption-changed";
      readonly photoId: string;
      readonly caption: string;
    }
  | {
      readonly type: "photos/removed";
      readonly photoId: string;
    }
  | {
      readonly type: "photos/moved";
      readonly fromIndex: number;
      readonly toIndex: number;
    }
  | { readonly type: "validation/cleared" };

function calculateState(values: SimilFormState): SimilFormState {
  return { ...values, ...calculateSimilValues(values) };
}

function normalizeRequirements(values: SimilFormState): RequirementsState {
  const stored = values._requirements;
  return stored !== undefined
    ? normalizeRequirementsState(stored)
    : parseLegacyRequirementOutputs(values);
}

function requirementsToJson(value: RequirementsState): JsonValue {
  return {
    gerais: [...value.gerais],
    fgts: [...value.fgts],
    compra: [...value.compra],
  };
}

function matriculaToJson(value: MatriculaState): JsonValue {
  const result: Record<string, JsonValue> = {};
  for (const [key, fieldValue] of Object.entries(value)) {
    if (typeof fieldValue === "string") result[key] = fieldValue;
  }
  return result;
}

function createInitialValues(initialValues: Partial<SimilFormState>): SimilFormState {
  const values = calculateState({ ...initialValues } as SimilFormState);
  const requirements = normalizeRequirements(values);
  const hasStoredRequirements = values._requirements !== undefined;
  const next: SimilFormState = {
    ...values,
    _requirements: requirementsToJson(requirements),
    ...(hasStoredRequirements ? buildRequirementOutputs(requirements) : {}),
  };

  const matricula = parseLegacyMatriculaState(next);
  const hasMatricula = Object.values(matricula).some(
    (value) => typeof value === "string" && value.trim().length > 0,
  );

  if (hasMatricula || next._matricula !== undefined) {
    return {
      ...next,
      _matricula: matriculaToJson(matricula),
      ...toLegacyMatriculaFields(matricula),
      matricula: buildCombinedDocumentsText(matricula, next.documentos),
    };
  }

  return next;
}

/** Cria o estado inicial e normaliza os campos derivados do template. */
export function createSimilEditorState(
  initialValues: Partial<SimilFormState> = {},
  initialPhotos: readonly SimilPhotoAsset[] = [],
): SimilEditorState {
  return {
    values: createInitialValues(initialValues),
    photos: [...initialPhotos],
    validationErrors: {},
    revision: 0,
  };
}

function commitValues(
  state: SimilEditorState,
  values: SimilFormState,
): SimilEditorState {
  return {
    ...state,
    values: calculateState(values),
    validationErrors: {},
    revision: state.revision + 1,
  };
}

function commitPhotos(
  state: SimilEditorState,
  photos: readonly SimilPhotoAsset[],
): SimilEditorState {
  return {
    ...state,
    photos: [...photos],
    validationErrors: {},
    revision: state.revision + 1,
  };
}

function withValidationErrors(
  state: SimilEditorState,
  errors: Readonly<Record<string, string>>,
): SimilEditorState {
  return { ...state, validationErrors: errors };
}

function hasMatriculaValue(value: MatriculaState): boolean {
  return Object.values(value).some(
    (item) => typeof item === "string" && item.trim().length > 0,
  );
}

/** Reducer puro para conectar os controles especiais ao formulário React. */
export function similEditorReducer(
  state: SimilEditorState,
  action: SimilEditorAction,
): SimilEditorState {
  const values = state.values;

  switch (action.type) {
    case "field/changed": {
      const next = { ...values, [action.fieldId]: action.value };
      if (action.fieldId === "documentos" && values._matricula !== undefined) {
        next.matricula = buildCombinedDocumentsText(
          parseLegacyMatriculaState(values),
          action.value,
        );
      }
      return commitValues(state, next);
    }

    case "multiselect/toggled": {
      const next = toggleSimilMultiSelectOption(
        values,
        action.controlId,
        action.option,
        action.checked,
      );
      return commitValues(state, next);
    }

    case "requirements/toggled": {
      const current = normalizeRequirements(values);
      const updated = updateRequirementSelection(
        current,
        action.groupId,
        action.option,
        action.checked,
      );
      return commitValues(state, {
        ...values,
        _requirements: requirementsToJson(updated),
        ...buildRequirementOutputs(updated),
      });
    }

    case "denial-justification/toggled": {
      const current = normalizeDenialJustifications(
        values._denialJustification ?? values.justGarantia,
      );
      const updated = updateDenialJustificationSelection(
        current,
        action.option,
        action.checked,
      );
      return commitValues(state, {
        ...values,
        _denialJustification: updated,
        justGarantia: formatDenialJustifications(updated),
      });
    }

    case "coordinate/changed":
      return commitValues(
        state,
        updateCoordinateField(values, action.fieldId, action.value),
      );

    case "matricula/changed": {
      const current = parseLegacyMatriculaState(values);
      const updated = updateMatriculaField(
        current,
        action.fieldId,
        action.value,
      );
      const next: SimilFormState = {
        ...values,
        _matricula: matriculaToJson(updated),
        ...toLegacyMatriculaFields(updated),
        matricula: buildCombinedDocumentsText(updated, values.documentos),
      };
      return commitValues(state, next);
    }

    case "area/changed": {
      const result = applyAreaControlValues(
        values,
        action.controlId,
        action.values,
      );
      return result.ok
        ? commitValues(state, result.state)
        : withValidationErrors(
            state,
            Object.fromEntries(
              Object.entries(result.errors).map(([key, message]) => [
                `${action.controlId}.${key}`,
                message,
              ]),
            ),
          );
    }

    case "pavements/changed": {
      const result = applyPavementControlValues(values, action.values);
      return result.ok
        ? commitValues(state, result.state)
        : withValidationErrors(
            state,
            Object.fromEntries(
              Object.entries(result.errors).map(([key, message]) => [
                `uic_pavimentos.${key}`,
                message,
              ]),
            ),
          );
    }

    case "garage/changed": {
      const result = applyGarageControlValues(values, action.values);
      return result.ok
        ? commitValues(state, result.state)
        : withValidationErrors(
            state,
            Object.fromEntries(
              Object.entries(result.errors).map(([key, message]) => [
                `uic_vagas.${key}`,
                message,
              ]),
            ),
          );
    }

    case "division/quantity-changed": {
      const result = setDivisionQuantity(
        values,
        action.room,
        action.value,
      );
      return result.ok
        ? commitValues(state, result.state)
        : withValidationErrors(state, result.errors);
    }

    case "division/other-changed":
      return commitValues(
        state,
        setOtherDivisionText(values, action.value),
      );

    case "division/cleared":
      return commitValues(state, clearDivision(values));

    case "equipment/toggled":
      return commitValues(
        state,
        toggleEquipment(values, action.option, action.checked),
      );

    case "photos/added": {
      try {
        return commitPhotos(
          state,
          appendSimilPhotos(state.photos, action.photos),
        );
      } catch (error) {
        return withValidationErrors(state, {
          photos:
            error instanceof Error
              ? error.message
              : "Não foi possível adicionar as fotografias.",
        });
      }
    }

    case "photos/caption-changed":
      return commitPhotos(
        state,
        updateSimilPhotoCaption(
          state.photos,
          action.photoId,
          action.caption,
        ),
      );

    case "photos/removed":
      return commitPhotos(
        state,
        removeSimilPhoto(state.photos, action.photoId),
      );

    case "photos/moved":
      return commitPhotos(
        state,
        moveSimilPhoto(
          state.photos,
          action.fromIndex,
          action.toIndex,
        ),
      );

    case "validation/cleared":
      return state.validationErrors && Object.keys(state.validationErrors).length > 0
        ? { ...state, validationErrors: {} }
        : state;

    default: {
      const exhaustive: never = action;
      return exhaustive;
    }
  }
}

/** Retorna o estado estruturado da matrícula sem expor os campos legados. */
export function getEditorMatricula(state: SimilEditorState): MatriculaState {
  return parseLegacyMatriculaState(state.values);
}

/** Retorna a seleção de multisseleção recuperada do estado atual. */
export function getEditorMultiSelectState(
  state: SimilEditorState,
  controlId: SimilMultiSelectId,
) {
  return getSimilMultiSelectState(state.values, controlId);
}

/** Indica se a matrícula já contém algum dado preenchido. */
export function editorHasMatricula(state: SimilEditorState): boolean {
  return hasMatriculaValue(getEditorMatricula(state));
}
