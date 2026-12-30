import type { Experience } from "@/interfaces/Experience";
import { sanitizeHtml } from "./html-content";

type ImageContent = Pick<Experience, "title" | "imageUrls" | "imageAlts" | "body">;

const opaqueName = /^([0-9a-f]{20,}|[0-9a-f-]{36}(-w640)?|[0-9]+|(img|dsc|pxl)[_-]?[0-9]+)$/i;

/** Consume el nombre local antes de que Storage lo sustituya por un UUID. */
export function imageNameAlt(source: string): string {
  const isUrl = /^(https?:|\/)/i.test(source);
  let name = source;
  if (isUrl) {
    try {
      const path = decodeURIComponent(source.split(/[?#]/)[0]);
      name = path.slice(path.lastIndexOf("/") + 1);
    } catch {
      return "";
    }
  }
  const stem = name.replace(/\.(jpe?g|png|gif|webp|avif|svg)$/i, "");
  if ((isUrl && stem === name) || opaqueName.test(stem)) return "";
  return stem.replace(/[_.\s-]+/g, " ").trim();
}

export function galleryAlt(item: Pick<ImageContent, "imageUrls" | "imageAlts" | "title">, index: number) {
  return item.imageAlts?.[index]?.trim() || imageNameAlt(item.imageUrls[index]) || item.title;
}

/** Extrae src y alt del mismo nodo. Solo el detalle mueve la portada fuera del cuerpo. */
export function contentCover(item: ImageContent, splitBody = false) {
  const body = item.body ?? "";
  const index = item.imageUrls.findIndex((url) => url?.trim());
  const cover = index < 0
    ? { image: "", imageAlt: "" }
    : { image: item.imageUrls[index], imageAlt: galleryAlt(item, index) };
  if ((!splitBody && cover.image) || !/<img\b/i.test(body) || typeof document === "undefined") {
    return { ...cover, body };
  }
  const template = document.createElement("template");
  template.innerHTML = sanitizeHtml(body);
  const img = template.content.querySelector("img[src]:not([src=''])");
  const src = img?.getAttribute("src");
  if (!img || !src || (cover.image && cover.image !== src)) return { ...cover, body };
  const imageAlt = item.imageAlts?.[index]?.trim() || (img.getAttribute("alt") ?? (imageNameAlt(src) || item.title));
  if (!splitBody) return { image: src, imageAlt, body };
  const parent = img.parentElement;
  img.remove();
  if (parent?.matches("p, a, figure") && !parent.children.length && !parent.textContent?.trim()) parent.remove();
  return { image: src, imageAlt, body: template.innerHTML };
}
