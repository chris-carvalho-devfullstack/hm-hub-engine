/** Aplica a máscara incremental mantendo apenas os dígitos de entrada. */
export function formatSimilOsNumber(raw: string): string {
  const original = String(raw ?? "").trim();
  if (!original) return "";
  const parts = original.split("/");
  const start = (parts[0] ?? "").replace(/\D/g, "").slice(0, 17);
  let suffix = "";
  if (parts.length > 1) {
    const afterSlash = parts.slice(1).join("/").replace(/\D/g, "");
    suffix = afterSlash.length >= 4 ? afterSlash.slice(4, 10) : "";
  } else if (original.replace(/\D/g, "").length > 17) {
    suffix = original.replace(/\D/g, "").slice(21, 27);
  }

  let formatted = start.slice(0, 4);
  if (start.length > 4) formatted += `. ${start.slice(4, 8)}`.replace(". ", ".");
  if (start.length > 8) formatted += `. ${start.slice(8, 17)}`.replace(". ", ".");
  if (start.length === 17) {
    formatted += "/2026";
    for (let index = 0; index < 3; index += 1) {
      if (suffix.length > index * 2) formatted += `.${suffix.slice(index * 2, index * 2 + 2)}`;
    }
  }
  return formatted;
}


/** Máscara de CEP aplicada pelo HTML original: 00.000-000. */
export function formatSimilCep(raw: string): string {
  const digits = String(raw ?? "").replace(/\D/g, "").slice(0, 8);
  if (digits.length > 5) return digits.slice(0, 2) + "." + digits.slice(2, 5) + "-" + digits.slice(5);
  if (digits.length > 2) return digits.slice(0, 2) + "." + digits.slice(2);
  return digits;
}
