/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Definição versionada e agregadora do template.
 *
 * Este módulo reúne os catálogos já extraídos em types.ts, fields.ts,
 * domains.ts e calculations.ts. Não implementa UI, persistência ou
 * renderização A4: sua função é oferecer um contrato único ao motor
 * de templates do HMHub.
 */

import type {
  SimilFieldDefinition,
  SimilTemplateDefinition,
  TemplateOptionDomain,
} from "./types";
import {
  similCalculations,
} from "./calculations";
import {
  similDomains,
  similMultiSelectDomains,
  similRequirementGroups,
} from "./domains";
import {
  similFieldIndex,
  similSections,
} from "./fields";

/**
 * SHA-256 do HTML original preservado em design/references/.
 * Não atualizar este valor quando o HTML de referência não mudar.
 */
export const SIMIL_SOURCE_SHA256 =
  "C08615CA6E63C17D52BE6993FB3AF6CC23F46DB3DB26230AA4CD4AB9DFDFECF9" as const;

/** Marca d'água encontrada literalmente no arquivo de referência. */
export const SIMIL_SOURCE_WATERMARK =
  "MODELO EMERGENCIAL\nVÁLIDO APENAS PARA LAUDOS EMITIDOS EM DEZ/2026" as const;

/** Identificação da extensão encontrada no HTML de referência. */
export const SIMIL_SOURCE_VERSION =
  "Unidade Isolada Construção v01 - extensão independente da base v68_61" as const;

/**
 * Os domínios de multisseleção finais da extensão UIC são agregados
 * aos domínios efetivos principais. Catálogos legados permanecem fora
 * desta definição para evitar que opções antigas apareçam no editor.
 */
const effectiveDomains = {
  ...similDomains,
  ...similMultiSelectDomains,
} satisfies Readonly<Record<string, TemplateOptionDomain>>;

/**
 * Definição principal do template CAIXA SIMIL — Unidade Isolada Construção.
 * A identidade visual institucional fica bloqueada e separada da UI HMHub.
 */
export const caixaSimilTemplate = {
  id: "caixa-simil-uic",
  code: "CAIXA-SIMIL-UIC",
  name: "CAIXA SIMIL — Unidade Isolada Construção",
  language: "pt-BR",
  sourceFile: "design/references/Laudo_SIMIL_Unidade_Isolada_Construcao_Contingencia.html",
  sourceHash: SIMIL_SOURCE_SHA256,
  sourceVersion: SIMIL_SOURCE_VERSION,
  document: {
    organization: "CAIXA",
    title: "LAUDO DE AVALIAÇÃO",
    modelName: "Simplificado de uso restrito",
    groupName: "Unidade Isolada Construção",
    versionLabel: "UIC v01",
    confidentialityFieldId: "sigilo",
  },
  brand: {
    primary: "#001E62",
    secondary: "#418FDE",
    accent: "#FF7500",
    ink: "#171717",
    line: "#343434",
    locked: true,
  },
  print: {
    pageSize: "A4",
    orientation: "portrait",
    widthMm: 210,
    heightMm: 297,
    photosPerPage: 6,
    printMargins: "templateDefined",
  },
  sections: similSections,
  domains: effectiveDomains,
  requirements: similRequirementGroups,
  calculations: similCalculations,
} as const satisfies SimilTemplateDefinition;

/** Alias explícito para consumo pelo registro de templates do HMHub. */
export const similTemplateDefinition: SimilTemplateDefinition =
  caixaSimilTemplate;

/** Índice rápido dos domínios ativos do template. */
export const similTemplateDomainIndex: Readonly<
  Record<string, TemplateOptionDomain>
> = caixaSimilTemplate.domains;

/** Retorna a definição de uma seção pelo identificador. */
export function getSimilTemplateSection(sectionId: string) {
  return caixaSimilTemplate.sections.find(
    (section) => section.id === sectionId,
  );
}

/** Retorna a definição de um domínio ativo pelo identificador. */
export function getSimilTemplateDomain(
  domainId: string,
): TemplateOptionDomain | undefined {
  return similTemplateDomainIndex[domainId];
}

/** Retorna um campo ativo ou auxiliar pelo identificador. */
export function getSimilTemplateField(
  fieldId: string,
): SimilFieldDefinition | undefined {
  return similFieldIndex[fieldId];
}

export interface SimilTemplateValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/**
 * Verifica integridade referencial da definição agregada.
 * A validação não altera os catálogos e não tenta corrigir divergências.
 */
export function validateSimilTemplateDefinition(): SimilTemplateValidationResult {
  const errors: string[] = [];
  const sectionIds = new Set<string>();
  const fieldIds = new Set<string>();
  const domainIds = new Set(
    Object.keys(caixaSimilTemplate.domains),
  );
  const calculationIds = new Set(
    caixaSimilTemplate.calculations.map((item) => item.id),
  );

  for (const section of caixaSimilTemplate.sections) {
    if (sectionIds.has(section.id)) {
      errors.push(`Identificador de seção duplicado: ${section.id}`);
    }
    sectionIds.add(section.id);

    for (const field of section.fields) {
      if (fieldIds.has(field.id)) {
        errors.push(`Identificador de campo duplicado: ${field.id}`);
      }
      fieldIds.add(field.id);

      if (field.kind === "select" || field.kind === "multiSelect") {
        if (!domainIds.has(field.domainKey)) {
          errors.push(
            `Campo ${field.id} referencia domínio inexistente: ${field.domainKey}`,
          );
        }
      }

      if (
        field.kind === "computed" &&
        !calculationIds.has(field.calculationId)
      ) {
        errors.push(
          `Campo ${field.id} referencia cálculo inexistente: ${field.calculationId}`,
        );
      }
    }
  }

  for (const requirement of caixaSimilTemplate.requirements) {
    if (!similFieldIndex[requirement.outputFieldId]) {
      errors.push(
        `Grupo de requisitos ${requirement.id} referencia campo de saída inexistente: ${requirement.outputFieldId}`,
      );
    }
  }

  if (!similFieldIndex[caixaSimilTemplate.document.confidentialityFieldId]) {
    errors.push(
      `Campo de sigilo inexistente: ${caixaSimilTemplate.document.confidentialityFieldId}`,
    );
  }

  const photoFields = caixaSimilTemplate.sections.flatMap((section) =>
    section.fields.filter((field) => field.kind === "photoGallery"),
  );
  if (photoFields.length !== 1) {
    errors.push(
      `Esperado exatamente um campo de galeria fotográfica; encontrados: ${photoFields.length}`,
    );
  } else if (
    photoFields[0].maximumPerPage !== caixaSimilTemplate.print.photosPerPage
  ) {
    errors.push(
      "A capacidade da galeria não corresponde à paginação fotográfica do documento.",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/** Resumo estrutural derivado, sem números digitados manualmente. */
export const similTemplateStructure = {
  sectionCount: caixaSimilTemplate.sections.length,
  fieldDefinitionCount: caixaSimilTemplate.sections.reduce(
    (total, section) => total + section.fields.length,
    0,
  ),
  domainCount: Object.keys(caixaSimilTemplate.domains).length,
  requirementGroupCount: caixaSimilTemplate.requirements.length,
  requirementOptionCount: caixaSimilTemplate.requirements.reduce(
    (total, group) => total + group.options.length,
    0,
  ),
  calculationCount: caixaSimilTemplate.calculations.length,
  photoPagesCapacity: caixaSimilTemplate.print.photosPerPage,
} as const;

export default caixaSimilTemplate;
