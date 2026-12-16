import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const originalPath = path.join(
  root,
  "design/references/Laudo_SIMIL_Unidade_Isolada_Construcao_Contingencia.html",
);

const html = fs.readFileSync(originalPath, "utf8");

// Usa a versão limpa da logomarca que o próprio HTML original
// seleciona para o cabeçalho definitivo do documento.
const logoMatch =
  html.match(/const CLEAN_LOGO\s*=\s*'data:image\/png;base64,([^']+)'/) ||
  html.match(/const LOGO\s*=\s*'data:image\/png;base64,([^']+)'/);

if (!logoMatch) {
  throw new Error("Não foi possível localizar a logomarca CAIXA original.");
}

const assetDirectory = path.join(root, "src/assets");

fs.mkdirSync(assetDirectory, { recursive: true });

fs.writeFileSync(
  path.join(assetDirectory, "caixa-simil-logo.png"),
  Buffer.from(logoMatch[1], "base64"),
);

// Recupera todos os blocos de CSS do documento original.
const styleBlocks = [
  ...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi),
].map((match) => match[1]);

if (styleBlocks.length === 0) {
  throw new Error("Nenhum bloco CSS foi encontrado no HTML original.");
}

let originalCss = styleBlocks.join("\n");

/*
 * As variáveis originalmente definidas em :root precisam ficar
 * disponíveis no contêiner da pré-visualização.
 */
const variables = new Map();

for (const match of originalCss.matchAll(/:root\s*\{([^}]*)\}/g)) {
  for (const declaration of match[1].split(";")) {
    const separator = declaration.indexOf(":");

    if (separator < 0) continue;

    const property = declaration.slice(0, separator).trim();
    const value = declaration.slice(separator + 1).trim();

    if (property.startsWith("--") && value) {
      variables.set(property, value);
    }
  }
}

// As regras @page serão declaradas fora do escopo do documento.
originalCss = originalCss.replace(/@page\s*\{[^{}]*\}/g, "");

// Evita que as regras do documento original alterem a interface HMHub.
// Todas as regras de apresentação passam a pertencer ao elemento #preview.
const scopedCss = `
#preview {
  ${[...variables].map(([key, value]) => `${key}:${value};`).join("\n")}

  --blue: #001E62;
  --orange: #FF7500;
  --secondary-blue: #418FDE;
  --ink: #171717;
  --line: #001E62;
  --paper: #ffffff;
  --soft: #eef4f8;

  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  background: #e9eef2;
}

@scope (#preview) {
${originalCss}
}

@page {
  size: A4 portrait;
  margin: 0;
}
`;

const cssPath = path.join(
  root,
  "src/templates/caixa-simil/SimilDocumentPreview.css",
);

fs.writeFileSync(cssPath, scopedCss, "utf8");

console.log("Identidade original da CAIXA extraída com sucesso.");
console.log("Logomarca: src/assets/caixa-simil-logo.png");
console.log("Estilos: src/templates/caixa-simil/SimilDocumentPreview.css");
console.log(`Blocos CSS processados: ${styleBlocks.length}`);