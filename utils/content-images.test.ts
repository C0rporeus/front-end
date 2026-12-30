import { contentCover, galleryAlt, imageNameAlt } from "./content-images";

const uuid = "https://cdn.test/55ba8524-46fb-4076-8559-16766d9b149d.jpg?sig=secret";
const base = { title: "Entrega continua", imageUrls: [], body: "" };

it.each([
  ["foto_imagen_gitops", "foto imagen gitops"],
  ["https://cdn.test/flujo%20de-c%C3%B3digo.PNG?sig=secret#fragment", "flujo de código"],
  ["IMG_1234.jpg", ""], [uuid, ""], ["https://cdn.test/download?id=123", ""],
  ["https://cdn.test/bad%ZZ.jpg", ""],
])("deriva texto legible para %s", (input, text) => expect(imageNameAlt(input)).toBe(text));

it("prioriza la descripción de la galería y mantiene el cuerpo con otra imagen", () => {
  const item = { ...base, imageUrls: [uuid, "/otro_flujo.jpg"], imageAlts: ["GitOps"], body: '<img src="/x.png">' };
  expect(contentCover(item, true)).toEqual({ image: uuid, imageAlt: "GitOps", body: item.body });
  expect(galleryAlt(item, 1)).toBe("otro flujo");
  expect(contentCover({ ...base, imageUrls: [uuid] }).imageAlt).toBe(base.title);
});

it("extrae la portada una vez, respeta las entidades y mantiene el resto", () => {
  const body = '<p><img alt="CI &amp; CD" src="https://cdn.test/a.png?x=1&amp;y=2"></p><img src="/b.png" alt="B">';
  const item = { ...base, body };
  expect(contentCover(item).body).toBe(body);
  expect(contentCover(item, true)).toEqual({
    image: "https://cdn.test/a.png?x=1&y=2", imageAlt: "CI & CD", body: '<img src="/b.png" alt="B">',
  });
});

it("distingue una descripción ausente de una imagen decorativa", () => {
  expect(contentCover({ ...base, body: '<img src="/git_ops.png">' }).imageAlt).toBe("git ops");
  expect(contentCover({ ...base, body: '<img src="/git_ops.png" alt="">' }).imageAlt).toBe("");
  expect(contentCover({ ...base, body: '<img onerror="x()">' }).image).toBe("");
});
