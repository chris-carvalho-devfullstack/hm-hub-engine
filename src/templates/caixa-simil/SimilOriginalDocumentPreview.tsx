import { useCallback, useEffect, useRef } from "react";
import {
  createPayload,
  similOriginalEmbeddedPreviewHtml,
} from "./simil-original-preview-utils";
import type { SimilFormState } from "./types";
import type { SimilPhotoAsset } from "./photos";

export interface SimilOriginalDocumentPreviewProps {
  readonly values: SimilFormState;
  readonly photos: readonly SimilPhotoAsset[];
  readonly className?: string;
}

export function SimilOriginalDocumentPreview({
  values,
  photos,
  className,
}: SimilOriginalDocumentPreviewProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);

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
      srcDoc={similOriginalEmbeddedPreviewHtml}
      onLoad={sendPayload}
    />
  );
}
