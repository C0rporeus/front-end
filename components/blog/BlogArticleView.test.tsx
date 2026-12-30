import { render, screen } from "@testing-library/react";
import BlogArticleView, { readEmbeddedArticle, selectRelated } from "./BlogArticleView";
import { Experience } from "@/interfaces/Experience";

const article = (id: string, tags: string[], createdAt = "2026-11-02T00:00:00Z"): Experience => ({
  id,
  title: `t-${id}`,
  summary: "",
  body: "",
  imageUrls: [],
  tags,
  visibility: "public",
  createdAt,
  updatedAt: createdAt,
});

const embed = (json: string) => {
  document.body.innerHTML = `<script id="__BLOG_ARTICLE__" type="application/json">${json}</script>`;
};

describe("readEmbeddedArticle", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("returns the article embedded by the server for the requested id", () => {
    embed(JSON.stringify({ ...article("abc", ["blog"]), body: "<p>hola</p>" }));
    expect(readEmbeddedArticle("abc")?.body).toBe("<p>hola</p>");
  });

  it("ignores data for another id, missing data and invalid JSON", () => {
    embed(JSON.stringify(article("other", ["blog"])));
    expect(readEmbeddedArticle("abc")).toBeNull();
    embed("{not json");
    expect(readEmbeddedArticle("abc")).toBeNull();
    document.body.innerHTML = "";
    expect(readEmbeddedArticle("abc")).toBeNull();
  });

  it("normalizes missing arrays", () => {
    embed(JSON.stringify({ id: "abc", title: "t" }));
    expect(readEmbeddedArticle("abc")).toMatchObject({ tags: [], imageUrls: [] });
  });
});

describe("selectRelated", () => {
  it("ranks by shared tags and excludes the current article", () => {
    const current = article("a", ["blog", "kubernetes", "go"]);
    const one = article("b", ["blog", "kubernetes"]);
    const two = article("c", ["blog", "kubernetes", "go"]);
    const none = article("d", ["recetas"]);
    expect(selectRelated(current, [current, one, two, none]).map((i) => i.id)).toEqual(["c", "b"]);
  });

  it("falls back to the latest articles when nothing is shared", () => {
    const current = article("a", ["x"]);
    expect(selectRelated(current, [current, article("b", ["y"])]).map((i) => i.id)).toEqual(["b"]);
  });
});

jest.mock("@/api/experiences", () => ({ listPublicExperiencesFresh: async () => [] }));
jest.mock("@/components/layout/landing/LandingHeader", () => () => null);

it("mantiene una única portada accesible al reemplazar el HTML estático", async () => {
  window.history.replaceState({}, "", "/blog/abc/");
  embed(JSON.stringify({
    ...article("abc", ["blog"]),
    body: '<p><img src="/flujo.png" alt="Ruta GitOps"></p><img src="/otra.png" alt="Control de cambios">',
  }));
  document.body.insertAdjacentHTML("beforeend", '<main id="__BLOG_STATIC__"><img alt="Ruta GitOps"></main>');
  const { container } = render(<BlogArticleView />);
  const hero = await screen.findByRole("img", { name: "Ruta GitOps" });
  expect(hero).toHaveClass("article-hero-image");
  expect(screen.getByRole("img", { name: "Control de cambios" })).toBeInTheDocument();
  expect(container.querySelectorAll("article img")).toHaveLength(2);
  expect(document.getElementById("__BLOG_STATIC__")).toBeNull();
  window.history.replaceState({}, "", "/");
});
