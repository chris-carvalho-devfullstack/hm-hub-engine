import { useMemo, useState, type Dispatch, type ReactNode } from "react";
import {
  areaControlDefinitions,
  getAreaControlValues,
  getGarageControlValues,
  getPavementControlValues,
  validateAreaControlValues,
  validateGarageControlValues,
  validatePavementControlValues,
  type AreaControlId,
  type AreaControlValues,
  type GarageControlValues,
  type PavementControlValues,
} from "./areas";
import {
  divisionRooms,
  getDivisionState,
  type DivisionRoom,
} from "./division";
import {
  equipmentOptions,
  getEquipmentState,
  type EquipmentOption,
} from "./equipment";
import { similLegacyMultiSelectDomains } from "./domains";
import { getEditorMatricula } from "./editor-state";
import {
  denialJustificationOptions,
  normalizeDenialJustifications,
  normalizeRequirementsState,
  requirementGroups,
} from "./requirements";
import type {
  DialogFieldDefinition,
  MatriculaState,
  RequirementGroupId,
} from "./types";
import type { SimilEditorAction, SimilEditorState } from "./editor-state";

interface SimilDialogHostProps {
  readonly field: DialogFieldDefinition | null;
  readonly state: SimilEditorState;
  readonly dispatch: Dispatch<SimilEditorAction>;
  readonly onClose: () => void;
}

const inputClassName =
  "mt-1 block w-full rounded-md border border-[#bec9c7] bg-white px-3 py-2 text-sm text-[#0d1c2e] outline-none focus:border-[#004541] focus:ring-2 focus:ring-[#004541]/15";
const labelClassName = "block text-xs font-semibold text-[#34423e]";
const panelClassName = "rounded-md border border-[#e0e8e5] bg-[#fbfcfc] p-3";

function ModalShell({
  title,
  description,
  onClose,
  children,
  footer,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d1c2e]/45 p-3 sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#dfe7e4] bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e8eeec] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#0d1c2e]">{title}</h2>
            {description ? <p className="mt-1 text-xs text-[#788580]">{description}</p> : null}
          </div>
          <button type="button" className="rounded-md px-2 py-1 text-xl leading-none text-[#65736f] hover:bg-[#f1f5f3]" onClick={onClose} aria-label="Fechar">×</button>
        </header>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <footer className="flex flex-wrap justify-end gap-2 border-t border-[#e8eeec] px-5 py-3">{footer}</footer> : null}
      </section>
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  primary = false,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={primary ? "button button-primary" : "button button-outline"}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function MatriculaDialog({
  state,
  dispatch,
  onClose,
}: {
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const matricula = getEditorMatricula(state);
  const fields: { id: keyof MatriculaState; label: string; placeholder?: string; inputMode?: "text" | "numeric" }[] = [
    { id: "numero", label: "Número da matrícula" },
    { id: "oficio", label: "Ofício" },
    { id: "uf", label: "UF", placeholder: "Ex.: MG" },
    { id: "cartorio", label: "Cartório" },
    { id: "comarca", label: "Comarca" },
    { id: "data", label: "Data" },
    { id: "cnm", label: "Código Nacional de Matrícula (CNM)" },
  ];

  return (
    <ModalShell
      title="Matrícula da unidade"
      description="Informe os dados registrais disponíveis. Os campos são salvos no estado do laudo ao serem alterados."
      onClose={onClose}
      footer={<ActionButton primary onClick={onClose}>Concluir</ActionButton>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((item) => (
          <label className={labelClassName} key={item.id}>
            {item.label}
            <input
              className={inputClassName}
              type={item.id === "data" ? "date" : "text"}
              inputMode={item.id === "uf" ? "text" : undefined}
              value={matricula[item.id] ?? ""}
              placeholder={item.placeholder}
              maxLength={item.id === "uf" ? 2 : undefined}
              style={item.id === "uf" ? { textTransform: "uppercase" } : undefined}
              onChange={(event) => dispatch({ type: "matricula/changed", fieldId: item.id, value: event.currentTarget.value })}
            />
          </label>
        ))}
      </div>
    </ModalShell>
  );
}

function AreaDialog({
  field,
  state,
  dispatch,
  onClose,
}: {
  field: DialogFieldDefinition;
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const controlId = field.id as AreaControlId;
  const [values, setValues] = useState<AreaControlValues>(() => getAreaControlValues(state.values, controlId));
  const [error, setError] = useState("");
  const labels = [
    ["privative", "Área privativa"],
    ["discontinuous", "Área descontínua"],
    ["common", "Área comum"],
  ] as const;

  function save() {
    const errors = validateAreaControlValues(values);
    if (Object.keys(errors).length > 0) {
      setError(Object.values(errors).join(" "));
      return;
    }
    dispatch({ type: "area/changed", controlId, values });
    onClose();
  }

  return (
    <ModalShell
      title={areaControlDefinitions[controlId].title}
      description="Informe as áreas em metros quadrados. Valores vazios serão mantidos como não informados."
      onClose={onClose}
      footer={<><ActionButton onClick={onClose}>Cancelar</ActionButton><ActionButton primary onClick={save}>Aplicar áreas</ActionButton></>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {labels.map(([key, label]) => (
          <label className={labelClassName} key={key}>
            {label} (m²)
            <input className={inputClassName} inputMode="decimal" value={values[key]} onChange={(event) => { setValues({ ...values, [key]: event.currentTarget.value }); setError(""); }} />
          </label>
        ))}
      </div>
      {error ? <p className="mt-3 text-xs text-red-700">{error}</p> : null}
    </ModalShell>
  );
}

function CountDialog({
  field,
  state,
  dispatch,
  onClose,
}: {
  field: DialogFieldDefinition;
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const [pavements, setPavements] = useState<PavementControlValues>(() => getPavementControlValues(state.values));
  const [garages, setGarages] = useState<GarageControlValues>(() => getGarageControlValues(state.values));
  const [error, setError] = useState("");
  const isPavements = field.id === "uic_pavimentos";

  const pavementLabels: { key: keyof PavementControlValues; label: string }[] = [
    { key: "basements", label: "Subsolos" },
    { key: "groundFloors", label: "Térreos" },
    { key: "mezzanines", label: "Mezaninos" },
    { key: "upperFloors", label: "Sobrelojas" },
    { key: "otherFloors", label: "Outros pavimentos" },
    { key: "roofFloors", label: "Coberturas" },
  ];
  const garageLabels: { key: keyof GarageControlValues; label: string }[] = [
    { key: "covered", label: "Vagas cobertas" },
    { key: "uncovered", label: "Vagas descobertas" },
  ];

  function save() {
    if (isPavements) {
      const errors = validatePavementControlValues(pavements);
      if (Object.keys(errors).length > 0) { setError(Object.values(errors).join(" ")); return; }
      dispatch({ type: "pavements/changed", values: pavements });
    } else {
      const errors = validateGarageControlValues(garages);
      if (Object.keys(errors).length > 0) { setError(Object.values(errors).join(" ")); return; }
      dispatch({ type: "garage/changed", values: garages });
    }
    onClose();
  }

  return (
    <ModalShell
      title={isPavements ? "Pavimentos da Unidade" : "Vagas de Garagem Definidas"}
      description="Informe quantidades inteiras não negativas. Campos vazios não serão considerados no total."
      onClose={onClose}
      footer={<><ActionButton onClick={onClose}>Cancelar</ActionButton><ActionButton primary onClick={save}>Aplicar quantidades</ActionButton></>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(isPavements ? pavementLabels : garageLabels).map((item) => (
          <label className={labelClassName} key={item.key}>
            {item.label}
            <input
              className={inputClassName}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={16}
              value={isPavements ? pavements[item.key as keyof PavementControlValues] : garages[item.key as keyof GarageControlValues]}
              onChange={(event) => {
                const value = event.currentTarget.value.replace(/\D/g, "");
                if (isPavements) setPavements({ ...pavements, [item.key]: value });
                else setGarages({ ...garages, [item.key]: value });
                setError("");
              }}
            />
          </label>
        ))}
      </div>
      {error ? <p className="mt-3 text-xs text-red-700">{error}</p> : null}
    </ModalShell>
  );
}

function DivisionDialog({
  state,
  dispatch,
  onClose,
}: {
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const initial = useMemo(() => getDivisionState(state.values), [state.values]);
  const [quantities, setQuantities] = useState<Record<string, string>>(() => Object.fromEntries(divisionRooms.map((room) => [room, String(initial.quantidades[room] ?? "")])));
  const [other, setOther] = useState(initial.outros);
  const [error, setError] = useState("");

  function save() {
    const parsed: { room: DivisionRoom; quantity: number }[] = [];
    for (const room of divisionRooms) {
      const raw = quantities[room]?.trim() ?? "";
      if (!raw) continue;
      if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
        setError(`Informe uma quantidade inteira não negativa para: ${room}.`);
        return;
      }
      const quantity = Number(raw);
      if (quantity > 0) parsed.push({ room, quantity });
    }
    dispatch({ type: "division/cleared" });
    for (const item of parsed) dispatch({ type: "division/quantity-changed", room: item.room, value: item.quantity });
    dispatch({ type: "division/other-changed", value: other });
    onClose();
  }

  return (
    <ModalShell
      title="Divisão interna"
      description="Informe a quantidade de cada compartimento existente na unidade."
      onClose={onClose}
      footer={<><ActionButton onClick={onClose}>Cancelar</ActionButton><ActionButton onClick={() => { setQuantities(Object.fromEntries(divisionRooms.map((room) => [room, ""]))); setOther(""); setError(""); }}>Limpar</ActionButton><ActionButton primary onClick={save}>Aplicar divisão</ActionButton></>}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {divisionRooms.map((room) => (
          <label className="flex items-center justify-between gap-3 rounded-md border border-[#e5ebe9] px-3 py-2 text-xs text-[#46544f]" key={room}>
            <span>{room}</span>
            <input
              className={`${inputClassName} mt-0 w-20 shrink-0`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={16}
              value={quantities[room] ?? ""}
              onChange={(event) => {
                setQuantities({ ...quantities, [room]: event.currentTarget.value.replace(/\D/g, "") });
                setError("");
              }}
            />
          </label>
        ))}
      </div>
      <label className={`${labelClassName} mt-4 block`}>
        Outros compartimentos
        <input className={inputClassName} value={other} onChange={(event) => setOther(event.currentTarget.value)} />
      </label>
      {error ? <p className="mt-3 text-xs text-red-700">{error}</p> : null}
    </ModalShell>
  );
}

function EquipmentDialog({
  state,
  dispatch,
  onClose,
}: {
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const selected = getEquipmentState(state.values).selected;
  return (
    <ModalShell
      title="Equipamentos da Unidade ou disponíveis no Empreendimento"
      description={`${selected.length} de ${equipmentOptions.length} opções selecionadas. A opção “Não Possui Equipamentos” é exclusiva.`}
      onClose={onClose}
      footer={<ActionButton primary onClick={onClose}>Concluir</ActionButton>}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {equipmentOptions.map((option) => (
          <label className="flex items-start gap-2 rounded-md border border-[#e5ebe9] px-3 py-2 text-xs text-[#46544f]" key={option}>
            <input className="mt-0.5 accent-[#004541]" type="checkbox" checked={selected.includes(option)} onChange={(event) => dispatch({ type: "equipment/toggled", option: option as EquipmentOption, checked: event.currentTarget.checked })} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </ModalShell>
  );
}

function RequirementsDialog({
  state,
  dispatch,
  onClose,
}: {
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const selected = normalizeRequirementsState(state.values._requirements);
  return (
    <ModalShell
      title="Requisitos não atendidos"
      description="Marque os requisitos aplicáveis. A consolidação textual do laudo será atualizada automaticamente."
      onClose={onClose}
      footer={<ActionButton primary onClick={onClose}>Concluir</ActionButton>}
    >
      <div className="space-y-5">
        {requirementGroups.map((group) => (
          <section key={group.id}>
            <h3 className="mb-2 text-sm font-semibold text-[#243630]">{group.title}</h3>
            <div className={panelClassName}>
              <div className="space-y-2">
                {group.options.map((option) => (
                  <label key={option} className="flex items-start gap-2 text-xs leading-relaxed text-[#46544f]">
                    <input className="mt-0.5 accent-[#004541]" type="checkbox" checked={selected[group.id].includes(option)} onChange={(event) => dispatch({ type: "requirements/toggled", groupId: group.id as RequirementGroupId, option, checked: event.currentTarget.checked })} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </ModalShell>
  );
}

function DenialJustificationDialog({
  state,
  dispatch,
  onClose,
}: {
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const selected = normalizeDenialJustifications(state.values._denialJustification ?? state.values.justGarantia);
  return (
    <ModalShell
      title="Justificativa da negativa"
      description="Selecione as justificativas aplicáveis à situação avaliada."
      onClose={onClose}
      footer={<ActionButton primary onClick={onClose}>Concluir</ActionButton>}
    >
      <div className={panelClassName}>
        <div className="space-y-3">
          {denialJustificationOptions.map((option) => (
            <label key={option} className="flex items-start gap-2 text-xs leading-relaxed text-[#46544f]">
              <input className="mt-0.5 accent-[#004541]" type="checkbox" checked={selected.includes(option)} onChange={(event) => dispatch({ type: "denial-justification/toggled", option, checked: event.currentTarget.checked })} />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>
    </ModalShell>
  );
}

function GroundFloorOccupancyDialog({
  state,
  dispatch,
  onClose,
}: {
  state: SimilEditorState;
  dispatch: Dispatch<SimilEditorAction>;
  onClose: () => void;
}) {
  const options = similLegacyMultiSelectDomains.ocupacaoTerreo.options;
  const stored = state.values._ocupacaoTerreo;
  const initial = Array.isArray(stored)
    ? stored.filter((item): item is string => typeof item === "string")
    : typeof state.values.ocupacaoTerreo === "string"
      ? options.filter((option) => (state.values.ocupacaoTerreo as string).includes(option))
      : [];
  const [selected, setSelected] = useState<string[]>(initial);

  function save() {
    dispatch({ type: "field/changed", fieldId: "_ocupacaoTerreo", value: selected });
    dispatch({ type: "field/changed", fieldId: "ocupacaoTerreo", value: selected.join(", ") });
    onClose();
  }

  return (
    <ModalShell
      title="Ocupação do térreo"
      description="Selecione as ocupações identificadas no térreo do prédio."
      onClose={onClose}
      footer={<><ActionButton onClick={() => setSelected([])}>Limpar</ActionButton><ActionButton primary onClick={save}>Aplicar seleção</ActionButton></>}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className="flex items-start gap-2 rounded-md border border-[#e5ebe9] px-3 py-2 text-xs text-[#46544f]">
            <input className="mt-0.5 accent-[#004541]" type="checkbox" checked={selected.includes(option)} onChange={(event) => setSelected(event.currentTarget.checked ? [...selected, option] : selected.filter((item) => item !== option))} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </ModalShell>
  );
}

export function SimilDialogHost({ field, state, dispatch, onClose }: SimilDialogHostProps) {
  if (!field) return null;

  switch (field.dialog) {
    case "matricula":
      return <MatriculaDialog state={state} dispatch={dispatch} onClose={onClose} />;
    case "area":
      return <AreaDialog field={field} state={state} dispatch={dispatch} onClose={onClose} />;
    case "count":
      return <CountDialog field={field} state={state} dispatch={dispatch} onClose={onClose} />;
    case "division":
      return <DivisionDialog state={state} dispatch={dispatch} onClose={onClose} />;
    case "equipment":
      return <EquipmentDialog state={state} dispatch={dispatch} onClose={onClose} />;
    case "groundFloorOccupancy":
      return <GroundFloorOccupancyDialog state={state} dispatch={dispatch} onClose={onClose} />;
    case "requirements":
      return <RequirementsDialog state={state} dispatch={dispatch} onClose={onClose} />;
    case "denialJustification":
      return <DenialJustificationDialog state={state} dispatch={dispatch} onClose={onClose} />;
    default: {
      const exhaustive: never = field.dialog;
      return exhaustive;
    }
  }
}
