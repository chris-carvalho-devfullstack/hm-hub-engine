import { useCallback, useEffect, useRef } from "react";
import originalSimilHtml from "../../../design/references/Laudo_SIMIL_Unidade_Isolada_Construcao_Contingencia.html?raw";
import type { SimilFormState } from "./types";
import type { SimilPhotoAsset } from "./photos";

export interface SimilOriginalDocumentPreviewProps {
  readonly values: SimilFormState;
  readonly photos: readonly SimilPhotoAsset[];
  readonly className?: string;
}

type PreviewPayload = {
  type: "hmhub-simil-preview";
  values: SimilFormState;
  photos: Array<{ data: string; caption: string }>;
};

function createPayload(
  values: SimilFormState,
  photos: readonly SimilPhotoAsset[],
): PreviewPayload {
  return {
    type: "hmhub-simil-preview",
    values,
    photos: photos.map((photo) => ({
      data: photo.previewUrl ?? "",
      caption: photo.caption ?? "",
    })),
  };
}

/**
 * Usa o HTML versionado da CAIXA como renderizador real.
 * A interface HMHub apenas alimenta os valores; não recria o documento.
 */
export function buildSimilOriginalPreviewHtml(embedded = false): string {
  const overrides = `
    <style id="hmhub-original-preview-overrides">
      .hmhub-preview-toolbar {
        position: sticky;
        top: 0;
        z-index: 999999;
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        padding: 10px 16px;
        border-bottom: 1px solid #c9d1d7;
        background: rgba(255,255,255,.96);
        font: 12px Arial, sans-serif;
      }
      .hmhub-preview-toolbar button {
        border: 0;
        border-radius: 4px;
        padding: 9px 13px;
        color: #fff;
        background: #001E62;
        font: bold 12px Arial, sans-serif;
        cursor: pointer;
      }
      .hmhub-preview-toolbar .secondary {
        background: #536b7b;
      }
      ${embedded ? ".hmhub-preview-toolbar { display: none !important; }" : ""}
      html, body {
        min-width: 0 !important;
        margin: 0 !important;
        background: #e9eef2 !important;
      }
      .toolbar,
      .form-panel {
        display: none !important;
      }
      .app {
        display: block !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .preview,
      #preview {
        display: block !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 18px !important;
        overflow-x: auto !important;
        overflow-y: visible !important;
      }
      .page {
        width: 210mm !important;
        max-width: none !important;
        margin: 0 auto 18px !important;
      }
      @media print {
        html, body {
          width: auto !important;
          min-width: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          background: #fff !important;
        }
        .toolbar, .form-panel, .hmhub-preview-toolbar {
          display: none !important;
        }
        .app, .preview, #preview {
          display: block !important;
          width: auto !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: visible !important;
        }
      }
    </style>
  `;

  const bridge = `
    <script id="hmhub-original-preview-bridge">
      (function () {
        function applyHmHubPayload(payload) {
          if (!payload || payload.type !== "hmhub-simil-preview") return;

          try {
            Object.keys(state).forEach(function (key) {
              delete state[key];
            });

            Object.assign(state, payload.values || {});
            state.grupoModelo = "Unidade Isolada Construção";
            state.sigilo = state.sigilo || "#INTERNO.CAIXA";

            photos.splice(
              0,
              photos.length,
              ...(payload.photos || []).map(function (photo) {
                return {
                  data: photo.data || "",
                  caption: photo.caption || ""
                };
              }).filter(function (photo) {
                return Boolean(photo.data);
              })
            );

            refreshForm();
            photoList();
            render();
          } catch (error) {
            console.error("Falha ao atualizar a pré-visualização SIMIL:", error);
          }
        }

        window.addEventListener("message", function (event) {
          if (event.origin !== window.location.origin) return;
          if (event.source !== window.parent && event.source !== window.opener) return;
          applyHmHubPayload(event.data);
        });

        // O documento só anuncia que está pronto depois de o HTML original
        // ter definido state, photos, refreshForm, photoList e render.
        const readyMessage = { type: "hmhub-simil-preview-ready" };
        if (window.parent !== window) {
          window.parent.postMessage(readyMessage, "*");
        }
        if (window.opener) {
          window.opener.postMessage(readyMessage, "*");
        }
      })();
    </script>
  `;

  const bodyOpenEnd = originalSimilHtml.toLowerCase().indexOf("<body");
  const bodyTagEnd = bodyOpenEnd >= 0
    ? originalSimilHtml.indexOf(">", bodyOpenEnd)
    : -1;
  const bodyClose = originalSimilHtml.toLowerCase().lastIndexOf("</body>");

  if (bodyTagEnd < 0 || bodyClose < 0) {
    throw new Error("O HTML de referência SIMIL não contém a estrutura body esperada.");
  }

  const previewToolbar = `
    <div class="hmhub-preview-toolbar">
      <button type="button" onclick="window.print()">Imprimir / Salvar PDF</button>
      <button type="button" class="secondary" onclick="window.close()">Fechar pré-visualização</button>
    </div>
  `;

  return (
    originalSimilHtml.slice(0, bodyTagEnd + 1) +
    previewToolbar +
    originalSimilHtml.slice(bodyTagEnd + 1, bodyClose) +
    overrides +
    bridge +
    originalSimilHtml.slice(bodyClose)
  );
}

export function openSimilOriginalPreviewWindow(
  values: SimilFormState,
  photos: readonly SimilPhotoAsset[],
): void {
  const popup = window.open("", "_blank");
  if (!popup) {
    window.alert(
      "O navegador bloqueou a nova janela. Permita pop-ups para este endereço e tente novamente.",
    );
    return;
  }

  const payload = createPayload(values, photos);

  function handlePreviewReady(event: MessageEvent) {
    if (event.source !== popup) return;
    if (event.origin !== window.location.origin) return;
    if (event.data?.type !== "hmhub-simil-preview-ready") return;

    popup.postMessage(payload, window.location.origin);
    window.removeEventListener("message", handlePreviewReady);
  }

  // Registra o listener antes de escrever o documento para não perder
  // o aviso de prontidão enviado pelo HTML original.
  window.addEventListener("message", handlePreviewReady);

  popup.document.open();
  popup.document.write(buildSimilOriginalPreviewHtml());
  popup.document.close();
}

export function SimilOriginalDocumentPreview({
  values,
  photos,
  className,
}: SimilOriginalDocumentPreviewProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const html = useRef<string>(buildSimilOriginalPreviewHtml(true));

  const sendPayload = useCallback(() => {
    const frame = frameRef.current;
    if (!frame?.contentWindow) return;

    frame.contentWindow.postMessage(
      createPayload(values, photos),
      window.location.origin,
    );
  }, [values, photos]);

  useEffect(() => {
    const frame = frameRef.current;

    function handlePreviewReady(event: MessageEvent) {
      if (!frame?.contentWindow) return;
      if (event.source !== frame.contentWindow) return;
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== "hmhub-simil-preview-ready") return;
      sendPayload();
    }

    window.addEventListener("message", handlePreviewReady);
    sendPayload();

    return () => {
      window.removeEventListener("message", handlePreviewReady);
    };
  }, [sendPayload]);

  return (
    <iframe
      ref={frameRef}
      title="Pré-visualização original do Laudo SIMIL CAIXA"
      className={className}
      srcDoc={html.current}
      onLoad={sendPayload}
    />
  );
}
