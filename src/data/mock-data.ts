export type ReportStatus = "Em elaboração" | "Concluído" | "Publicado";

export type ReportItem = {
  id: string;
  title: string;
  property: string;
  client: string;
  template: string;
  updatedAt: string;
  status: ReportStatus;
};

export const reports: ReportItem[] = [
  { id: "SIMIL-2026-0148", title: "Avaliação de unidade residencial", property: "Rua das Acácias, 145 · Centro", client: "Mariana Oliveira", template: "CAIXA · SIMIL", updatedAt: "Hoje, 10:42", status: "Em elaboração" },
  { id: "SIMIL-2026-0147", title: "Laudo de avaliação imobiliária", property: "Av. João Pinheiro, 820 · Centro", client: "Rafael Mendes", template: "CAIXA · SIMIL", updatedAt: "Ontem, 16:18", status: "Concluído" },
  { id: "HM-2026-0032", title: "Vistoria técnica de imóvel", property: "Rua Rio Grande do Sul, 61 · São Domingos", client: "Construtora Horizonte", template: "Modelo personalizado", updatedAt: "12 dez, 14:05", status: "Publicado" },
  { id: "SIMIL-2026-0146", title: "Avaliação de imóvel urbano", property: "Rua Pernambuco, 330 · Centro", client: "Ana Paula Costa", template: "CAIXA · SIMIL", updatedAt: "11 dez, 09:30", status: "Concluído" },
];

export const monthlyActivity = [
  { month: "Jul", value: 8 },
  { month: "Ago", value: 12 },
  { month: "Set", value: 9 },
  { month: "Out", value: 16 },
  { month: "Nov", value: 13 },
  { month: "Dez", value: 19 },
];
