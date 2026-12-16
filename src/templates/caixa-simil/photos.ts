/**
 * HMHub Engenharia
 * CAIXA SIMIL - Unidade Isolada Construção
 *
 * Regras de domínio da galeria fotográfica do laudo.
 * A camada de interface cria/revoga URLs de prévia e a camada de persistência
 * envia os arquivos ao Storage. Este módulo mantém metadados e ordenação.
 */

import type { SimilPhoto } from "./types";

/** O template original utiliza seis fotografias por página A4. */
export const SIMIL_PHOTOS_PER_PAGE = 6 as const;

/** Corresponde ao atributo accept="image/*" do controle original. */
export const SIMIL_ACCEPTED_PHOTO_MIME_TYPES = ["image/*"] as const;

/**
 * Representação utilizada durante a edição.
 *
 * `file` é o arquivo original, mantido fora dos metadados persistidos no banco.
 * `previewUrl` pode ser uma URL temporária criada pela interface ou uma URL
 * recuperada do Storage. A interface é responsável por revogar URLs temporárias.
 */
export interface SimilPhotoAsset extends SimilPhoto {
  readonly file?: File;
  readonly previewUrl?: string;
}

export interface SimilPhotoFileValidation {
  readonly valid: boolean;
  readonly reason?: "unsupported-mime-type";
}

export interface CreateSimilPhotoAssetInput {
  readonly id: string;
  readonly file: File;
  readonly previewUrl: string;
  readonly position: number;
  readonly caption?: string;
  readonly width?: number;
  readonly height?: number;
}

/** Valida o tipo sem impor limite de tamanho não previsto no template original. */
export function validateSimilPhotoFile(
  file: Pick<File, "type">,
): SimilPhotoFileValidation {
  if (file.type && !file.type.toLowerCase().startsWith("image/")) {
    return { valid: false, reason: "unsupported-mime-type" };
  }

  return { valid: true };
}

/** Cria um item de galeria a partir de um arquivo selecionado pelo usuário. */
export function createSimilPhotoAsset(
  input: CreateSimilPhotoAssetInput,
): SimilPhotoAsset {
  if (!input.id.trim()) {
    throw new Error("A fotografia precisa de um identificador.");
  }

  if (!Number.isInteger(input.position) || input.position < 0) {
    throw new Error("A posição da fotografia deve ser um inteiro não negativo.");
  }

  const validation = validateSimilPhotoFile(input.file);
  if (!validation.valid) {
    throw new Error("O arquivo selecionado não é uma imagem compatível.");
  }

  return {
    id: input.id,
    caption: input.caption ?? input.file.name,
    position: input.position,
    mimeType: input.file.type || undefined,
    fileSize: input.file.size,
    ...(input.width !== undefined ? { width: input.width } : {}),
    ...(input.height !== undefined ? { height: input.height } : {}),
    file: input.file,
    previewUrl: input.previewUrl,
  };
}

/**
 * Retorna uma cópia ordenada pela posição, com posições sequenciais iniciadas em zero.
 * A ordem original do array é usada como desempate para posições repetidas.
 */
export function normalizeSimilPhotoOrder<T extends SimilPhotoAsset>(
  photos: readonly T[],
): T[] {
  return photos
    .map((photo, originalIndex) => ({ photo, originalIndex }))
    .sort(
      (a, b) =>
        a.photo.position - b.photo.position ||
        a.originalIndex - b.originalIndex,
    )
    .map(({ photo }, position) => ({ ...photo, position }));
}

/** Adiciona fotografias ao final da galeria e recalcula suas posições. */
export function appendSimilPhotos<T extends SimilPhotoAsset>(
  photos: readonly T[],
  additions: readonly T[],
): T[] {
  const current = normalizeSimilPhotoOrder(photos);
  const knownIds = new Set(current.map((photo) => photo.id));

  for (const photo of additions) {
    if (knownIds.has(photo.id)) {
      throw new Error(`Identificador de fotografia duplicado: ${photo.id}`);
    }
    knownIds.add(photo.id);
  }

  return [...current, ...additions].map((photo, position) => ({
    ...photo,
    position,
  }));
}

/** Atualiza a legenda sem alterar arquivo, prévia ou posição. */
export function updateSimilPhotoCaption<T extends SimilPhotoAsset>(
  photos: readonly T[],
  photoId: string,
  caption: string,
): T[] {
  return photos.map((photo) =>
    photo.id === photoId ? { ...photo, caption } : photo,
  );
}

/** Remove uma fotografia pelo identificador e reindexa as restantes. */
export function removeSimilPhoto<T extends SimilPhotoAsset>(
  photos: readonly T[],
  photoId: string,
): T[] {
  return normalizeSimilPhotoOrder(photos)
    .filter((photo) => photo.id !== photoId)
    .map((photo, position) => ({ ...photo, position }));
}

/**
 * Move uma fotografia da posição de origem para a posição de destino.
 * Os índices são baseados em zero, como os índices de arrays e o HTML original.
 */
export function moveSimilPhoto<T extends SimilPhotoAsset>(
  photos: readonly T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  const ordered = normalizeSimilPhotoOrder(photos);

  if (
    !Number.isInteger(fromIndex) ||
    !Number.isInteger(toIndex) ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= ordered.length ||
    toIndex >= ordered.length
  ) {
    return ordered;
  }

  if (fromIndex === toIndex) return ordered;

  const next = [...ordered];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) return ordered;

  next.splice(toIndex, 0, moved);
  return next.map((photo, position) => ({ ...photo, position }));
}

/** Divide as fotografias em páginas com até seis itens cada. */
export function paginateSimilPhotos<T extends SimilPhotoAsset>(
  photos: readonly T[],
): T[][] {
  const ordered = normalizeSimilPhotoOrder(photos);
  if (ordered.length === 0) return [[]];

  const pages: T[][] = [];
  for (
    let index = 0;
    index < ordered.length;
    index += SIMIL_PHOTOS_PER_PAGE
  ) {
    pages.push(ordered.slice(index, index + SIMIL_PHOTOS_PER_PAGE));
  }

  return pages;
}

/** A primeira fotografia também é utilizada na identificação/capa do SIMIL. */
export function getSimilCoverPhoto<T extends SimilPhotoAsset>(
  photos: readonly T[],
): T | undefined {
  return normalizeSimilPhotoOrder(photos)[0];
}

/** Quantidade de páginas fotográficas, considerando uma página vazia no estado inicial. */
export function getSimilPhotoPageCount(
  photos: readonly SimilPhotoAsset[],
): number {
  return paginateSimilPhotos(photos).length;
}

/**
 * Produz somente os metadados persistíveis no registro do laudo.
 * File e previewUrl permanecem fora do banco e são tratados pelo Storage/IndexedDB.
 */
export function toPersistedSimilPhotoMetadata(
  photos: readonly SimilPhotoAsset[],
): SimilPhoto[] {
  return normalizeSimilPhotoOrder(photos).map((photo) => ({
    id: photo.id,
    caption: photo.caption,
    position: photo.position,
    ...(photo.storagePath !== undefined
      ? { storagePath: photo.storagePath }
      : {}),
    ...(photo.mimeType !== undefined ? { mimeType: photo.mimeType } : {}),
    ...(photo.fileSize !== undefined ? { fileSize: photo.fileSize } : {}),
    ...(photo.width !== undefined ? { width: photo.width } : {}),
    ...(photo.height !== undefined ? { height: photo.height } : {}),
  }));
}
