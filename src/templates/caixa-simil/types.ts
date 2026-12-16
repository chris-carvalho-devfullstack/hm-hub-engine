
/**
 * HMHub Engenharia
 * CAIXA SIMIL - Unidade Isolada Construção
 *
 * Tipos fundamentais para a reconstrução do template.
 *
 * A definição preserva os identificadores originais do HTML,
 * mas separa os dados do formulário, os controles especiais
 * e as regras de apresentação do documento.
 */

/* ============================================================
 * 1. Valores e estado do formulário
 * ============================================================
 */

export type JsonPrimitive = string | number | boolean | null;

export type JsonValue =
  | JsonPrimitive
  | JsonValue[]
  | { [key: string]: JsonValue };

export type SimilFieldId = string;

export type SimilFieldValue = JsonValue | undefined;

export type SimilFormState = Record<
  SimilFieldId,
  SimilFieldValue
>;

/* ============================================================
 * 2. Metadados de origem e apresentação
 * ============================================================
 */

export interface SourceReference {
  /** Grupo ou seção de origem no HTML. */
  readonly group: string;

  /** Identificador original encontrado no HTML. */
  readonly originalId?: string;

  /** Identificador utilizado na estrutura final. */
  readonly finalId?: string;

  /** Observação sobre alterações feitas por extensões. */
  readonly notes?: string;
}

export type FieldColumnSpan = 1 | 2 | 3 | 4 | 5 | 6;

export interface FieldLayout {
  readonly columnSpan?: FieldColumnSpan;
  readonly minHeightMm?: number;
  readonly fullWidth?: boolean;
}

export interface FieldCondition {
  readonly fieldId: SimilFieldId;
  readonly operator:
    | "equals"
    | "notEquals"
    | "includes"
    | "notEmpty";
  readonly value?: JsonPrimitive;
}

export interface FieldDefinitionBase {
  readonly id: SimilFieldId;
  readonly label: string;

  readonly source: SourceReference;

  readonly description?: string;
  readonly placeholder?: string;

  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly hidden?: boolean;

  readonly defaultValue?: SimilFieldValue;

  readonly layout?: FieldLayout;
  readonly visibleWhen?: FieldCondition;
}

/* ============================================================
 * 3. Campos comuns
 * ============================================================
 */

export type TextInputKind =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "dateBR"
  | "moneyBR";

export interface TextFieldDefinition
  extends FieldDefinitionBase {
  readonly kind: TextInputKind;

  /** Máscara de entrada explicitamente definida pelo HTML SIMIL. */
  readonly inputMask?: "similOs" | "cep";

  readonly min?: number;
  readonly max?: number;
  readonly step?: number;

  readonly minLength?: number;
  readonly maxLength?: number;

  readonly rows?: number;

  readonly inputMode?:
    | "text"
    | "numeric"
    | "decimal"
    | "email"
    | "tel";
}

/* ============================================================
 * 4. Campos de seleção
 * ============================================================
 */

export interface SelectFieldDefinition
  extends FieldDefinitionBase {
  readonly kind: "select";

  /** Referência ao domínio de opções do template. */
  readonly domainKey: string;

  /** Permite valores livres quando a regra original exigir. */
  readonly allowCustomValue?: boolean;
}

export interface MultiSelectFieldDefinition
  extends FieldDefinitionBase {
  readonly kind: "multiSelect";

  readonly domainKey: string;

  /** Chave do estado auxiliar do controle. */
  readonly selectionStateKey: string;

  /** Campo textual que recebe a seleção consolidada. */
  readonly outputFieldId: SimilFieldId;

  readonly separator?: string;

  /** Chaves que não podem coexistir com outras opções. */
  readonly exclusiveOptions?: readonly string[];
}

/* ============================================================
 * 5. Campos calculados e somente leitura
 * ============================================================
 */

export type SimilCalculationId =
  | "registeredAreaTotal"
  | "nonRegisteredAreaTotal"
  | "privateAreaTotal"
  | "discontinuousAreaTotal"
  | "commonAreaTotal"
  | "totalConstructedArea"
  | "totalFloors"
  | "totalGarageSpaces"
  | "equivalentDepth"
  | "globalProductValue"
  | "latitudeDecimal"
  | "longitudeDecimal";

export interface ComputedFieldDefinition
  extends FieldDefinitionBase {
  readonly kind: "computed";

  readonly calculationId: SimilCalculationId;

  readonly unit?: string;

  readonly precision?: number;

  readonly displayAs?:
    | "text"
    | "number"
    | "area"
    | "currency"
    | "coordinate";
}

/* ============================================================
 * 6. Controles especiais
 * ============================================================
 */

export type SimilDialogKind =
  | "matricula"
  | "area"
  | "count"
  | "division"
  | "equipment"
  | "groundFloorOccupancy"
  | "requirements"
  | "denialJustification";

export interface DialogFieldDefinition
  extends FieldDefinitionBase {
  readonly kind: "dialog";

  readonly dialog: SimilDialogKind;

  readonly stateKey: string;

  readonly outputFieldId?: SimilFieldId;
}

export interface CoordinateFieldDefinition
  extends FieldDefinitionBase {
  readonly kind: "coordinate";

  readonly axis: "latitude" | "longitude";

  readonly component:
    | "hemisphere"
    | "degrees"
    | "minutes"
    | "seconds";

  readonly direction?: "north" | "south" | "west" | "east";
}

export interface PhotoGalleryFieldDefinition
  extends FieldDefinitionBase {
  readonly kind: "photoGallery";

  readonly stateKey: "photos";

  readonly maximumPerPage: number;

  readonly acceptedMimeTypes: readonly string[];
}

/* ============================================================
 * 7. União dos tipos de campo
 * ============================================================
 */

export type SimilFieldDefinition =
  | TextFieldDefinition
  | SelectFieldDefinition
  | MultiSelectFieldDefinition
  | ComputedFieldDefinition
  | DialogFieldDefinition
  | CoordinateFieldDefinition
  | PhotoGalleryFieldDefinition;

/* ============================================================
 * 8. Seções do formulário
 * ============================================================
 */

export interface TemplateSectionDefinition {
  readonly id: string;
  readonly title: string;

  readonly description?: string;

  /** Número e identificação da seção no modelo original. */
  readonly sourceSection?: string;

  readonly order: number;

  readonly fields: readonly SimilFieldDefinition[];

  readonly collapsible?: boolean;

  readonly defaultExpanded?: boolean;
}

/* ============================================================
 * 9. Domínios e opções
 * ============================================================
 */

export type DomainSource =
  | "original"
  | "extension"
  | "finalPatch";

export interface TemplateOptionDomain {
  readonly id: string;

  readonly options: readonly string[];

  /** Precedência observada no HTML. */
  readonly source: DomainSource;

  readonly description?: string;
}

export type TemplateDomains = Readonly<
  Record<string, TemplateOptionDomain>
>;

/* ============================================================
 * 10. Requisitos não atendidos
 * ============================================================
 */

export type RequirementGroupId =
  | "gerais"
  | "fgts"
  | "compra";

export interface RequirementGroupDefinition {
  readonly id: RequirementGroupId;

  readonly title: string;

  readonly options: readonly string[];

  /** Campo do laudo que recebe o texto consolidado. */
  readonly outputFieldId: SimilFieldId;

  readonly separator?: string;
}

export interface RequirementsState {
  readonly gerais: string[];
  readonly fgts: string[];
  readonly compra: string[];
}

/* ============================================================
 * 11. Dados estruturados da matrícula
 * ============================================================
 */

export interface MatriculaState {
  readonly numero?: string;
  readonly cartorio?: string;
  readonly oficio?: string;
  readonly comarca?: string;
  readonly uf?: string;
  readonly data?: string;
  readonly cnm?: string;
}

/* ============================================================
 * 12. Dados auxiliares de áreas e quantidades
 * ============================================================
 */

export interface AreaBreakdown {
  readonly privative: number;
  readonly discontinuous: number;
  readonly common: number;
}

export interface PavementBreakdown {
  readonly basements: number;
  readonly groundFloors: number;
  readonly mezzanines: number;
  readonly upperFloors: number;
  readonly otherFloors: number;
  readonly roofFloors: number;
}

export interface GarageBreakdown {
  readonly covered: number;
  readonly uncovered: number;
}

/* ============================================================
 * 13. Coordenadas
 * ============================================================
 */

export interface CoordinateInput {
  readonly hemisphere?: "Sul" | "Norte";

  readonly degrees?: number;
  readonly minutes?: number;
  readonly seconds?: number;
}

export interface GeographicCoordinates {
  readonly latitude: CoordinateInput;
  readonly longitude: CoordinateInput;

  readonly datum: string;
}

/* ============================================================
 * 14. Fotografias e anexos
 * ============================================================
 */

export interface SimilPhoto {
  readonly id: string;

  /** Caminho do arquivo no Supabase Storage. */
  readonly storagePath?: string;

  /** Legenda que será impressa no documento. */
  readonly caption: string;

  /** Posição da fotografia no relatório. */
  readonly position: number;

  readonly mimeType?: string;
  readonly fileSize?: number;

  readonly width?: number;
  readonly height?: number;
}

export interface PhotoGalleryState {
  readonly photos: SimilPhoto[];
}

/* ============================================================
 * 15. Estado auxiliar completo do SIMIL
 * ============================================================
 */

export interface SimilAuxiliaryState {
  readonly _requirements?: RequirementsState;

  readonly _infraUrbana?: string[];
  readonly _servicosPublicos?: string[];

  readonly _ocupTerreno?: string[];
  readonly _infraEmp?: string[];

  readonly _divisaoInterna?: Record<string, number>;

  readonly _equipamentos?: string[];

  readonly _matricula?: MatriculaState;

  readonly _areasAverbadas?: AreaBreakdown;
  readonly _areasNaoAverbadas?: AreaBreakdown;

  readonly _pavimentos?: PavementBreakdown;

  readonly _vagas?: GarageBreakdown;

  readonly _coordinates?: GeographicCoordinates;
}

/* ============================================================
 * 16. Cálculos do template
 * ============================================================
 */

export interface CalculationDefinition {
  readonly id: SimilCalculationId;

  readonly label: string;

  readonly inputFieldIds: readonly SimilFieldId[];

  readonly outputFieldId?: SimilFieldId;

  readonly unit?: string;

  readonly precision?: number;
}

/* ============================================================
 * 17. Documento e identidade institucional CAIXA
 * ============================================================
 */

export interface TemplateDocumentIdentity {
  readonly organization: "CAIXA";

  readonly title: string;

  readonly modelName: string;

  readonly groupName: string;

  readonly versionLabel: string;

  readonly confidentialityFieldId: SimilFieldId;
}

export interface TemplateBrandIdentity {
  readonly primary: "#001E62" | string;
  readonly secondary: "#005CA9" | string;
  readonly accent: "#FF7500" | string;
  readonly ink: "#171717" | string;
  readonly line: "#343434" | string;

  readonly locked: true;
}

export interface TemplatePrintSettings {
  readonly pageSize: "A4";

  readonly orientation: "portrait";

  readonly widthMm: 210;
  readonly heightMm: 297;

  readonly photosPerPage: 6;

  readonly printMargins: "templateDefined";
}

/* ============================================================
 * 18. Definição completa do template
 * ============================================================
 */

export interface SimilTemplateDefinition {
  readonly id: "caixa-simil-uic";

  readonly code: "CAIXA-SIMIL-UIC";

  readonly name: string;

  readonly language: "pt-BR";

  readonly sourceFile: string;

  readonly sourceHash: string;

  readonly sourceVersion: string;

  readonly document: TemplateDocumentIdentity;

  readonly brand: TemplateBrandIdentity;

  readonly print: TemplatePrintSettings;

  readonly sections: readonly TemplateSectionDefinition[];

  readonly domains: TemplateDomains;

  readonly requirements: readonly RequirementGroupDefinition[];

  readonly calculations: readonly CalculationDefinition[];
}

/* ============================================================
 * 19. Matriz de paridade
 * ============================================================
 */

export type ParityStatus =
  | "not_started"
  | "implemented"
  | "tested"
  | "approved";

export type ParityCategory =
  | "field"
  | "domain"
  | "calculation"
  | "specialControl"
  | "layout"
  | "printing"
  | "photo";

export interface TemplateParityItem {
  readonly id: string;

  readonly category: ParityCategory;

  readonly description: string;

  readonly sourceReference?: string;

  readonly status: ParityStatus;

  readonly notes?: string;
}
