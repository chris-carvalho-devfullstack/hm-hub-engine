import { useEffect, useMemo, useRef } from "react";
import previewCss from "./SimilDocumentPreview.css?inline";
import { renderSimilDocument } from "./simil-document-preview-renderer";
import type { SimilPhotoAsset } from "./photos";
import type { SimilFormState } from "./types";

export interface SimilDocumentPreviewProps {
  readonly values: SimilFormState;
  readonly photos: readonly SimilPhotoAsset[];
}

export function SimilDocumentPreview({
  values,
  photos,
}: SimilDocumentPreviewProps) {
  const documentHtml = useMemo(
    () => renderSimilDocument(values, photos),
    [values, photos],
  );
  const viewportRef = useRef<HTMLDivElement>(null);
  const documentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const documentElement = documentRef.current;
    if (!viewport || !documentElement) return;

    // A largura nominal de uma folha A4 em CSS pixels (96 dpi).
    // O conteúdo é medido antes do zoom para também detectar elementos
    // internos que ultrapassem a largura nominal da folha.
    const a4WidthPx = (210 * 96) / 25.4;

    const fitDocument = () => {
      documentElement.style.setProperty("zoom", "1");
      documentElement.style.width = `${a4WidthPx}px`;

      const naturalWidth = Math.max(a4WidthPx, documentElement.scrollWidth);
      const availableWidth = Math.max(1, viewport.clientWidth - 16);
      const scale = Math.min(1, availableWidth / naturalWidth);

      documentElement.style.width = `${naturalWidth}px`;
      documentElement.style.setProperty("zoom", String(scale));
      documentElement.dataset.previewScale = scale.toFixed(4);
    };

    const observer = new ResizeObserver(fitDocument);
    observer.observe(viewport);

    const frame = window.requestAnimationFrame(fitDocument);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [documentHtml]);

  return (
    <div
      ref={viewportRef}
      className="simil-document-preview-scroll"
      aria-label="Documento A4 em pré-visualização"
    >
      <style>{previewCss}</style>
      <div
        ref={documentRef}
        id="preview"
        dangerouslySetInnerHTML={{ __html: documentHtml }}
      />
    </div>
  );
}
