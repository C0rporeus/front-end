import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AdminPage from "@/pages/admin";
import { createExperience, listPrivateExperiences, updateExperience } from "@/api/experiences";

const router = { query: { view: "blog" } };
jest.mock("next/router", () => ({ useRouter: () => router }));
jest.mock("next/dynamic", () => () => () => null);
jest.mock("@/components/layout/landing/LandingHeader", () => () => null);
jest.mock("@/context/auth-context", () => ({
  useAuth: () => ({ token: "token", isAuthenticated: true, isAuthReady: true }),
}));
jest.mock("@/api/experiences", () => ({
  listPrivateExperiences: jest.fn().mockResolvedValue([]),
  createExperience: jest.fn(), updateExperience: jest.fn(),
}));
jest.mock("@/api/ops", () => ({
  getOpsMetrics: jest.fn(), getOpsAlerts: jest.fn(), getOpsHealth: jest.fn(),
  getOpsHistory: () => ({ items: [] }), getOpsSummary: jest.fn(),
}));
jest.mock("@/api/upload", () => ({
  uploadImageWithPreview: async () => ({ url: "https://cdn.test/a.png", previewUrl: "https://cdn.test/a.png?sig=1" }),
}));

it("envía los textos en el orden de las URL al crear y quitar imágenes", async () => {
  render(<AdminPage />);
  fireEvent.change(await screen.findByPlaceholderText("Título del artículo"), { target: { value: "GitOps" } });
  fireEvent.change(screen.getByLabelText("Subir imágenes desde archivo"), {
    target: { files: [new File(["img"], "foto_imagen_gitops.png", { type: "image/png" })] },
  });
  expect(await screen.findByLabelText("Texto alternativo 1")).toHaveValue("foto imagen gitops");
  fireEvent.change(screen.getByLabelText("URLs de imagen"), {
    target: { value: "https://cdn.test/b.png\nhttps://cdn.test/a.png\nhttps://cdn.test/flujo_CD.png" },
  });
  fireEvent.click(screen.getAllByLabelText("Eliminar imagen")[0]);
  fireEvent.click(screen.getByRole("button", { name: "Crear" }));
  await waitFor(() => expect(createExperience).toHaveBeenCalledWith("token", expect.objectContaining({
    imageUrls: ["https://cdn.test/a.png", "https://cdn.test/flujo_CD.png"], imageAlts: ["foto imagen gitops", "flujo CD"],
  })));
});

it("permite editar el texto sin persistir la firma temporal", async () => {
  jest.mocked(listPrivateExperiences).mockResolvedValueOnce([{
    id: "abc", title: "GitOps", tags: ["blog"], body: "", summary: "", visibility: "public", createdAt: "", updatedAt: "",
    imageUrls: ["https://cdn.test/a.png?X-Goog-Signature=abc"], imageAlts: ["Flujo anterior"],
  }]);
  render(<AdminPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Editar" }));
  fireEvent.change(screen.getByDisplayValue("Flujo anterior"), { target: { value: "Flujo actualizado" } });
  fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
  await waitFor(() => expect(updateExperience).toHaveBeenCalledWith("token", "abc", expect.objectContaining({
    imageUrls: ["https://cdn.test/a.png"], imageAlts: ["Flujo actualizado"],
  })));
});
