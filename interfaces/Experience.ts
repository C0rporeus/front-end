export type Experience = {
  id: string;
  title: string;
  summary: string;
  body: string;
  imageUrls: string[];
  imageAlts?: string[];
  /** Miniatura de 640 px de la portada (solo en el listado `cards`). */
  thumbUrl?: string;
  tags: string[];
  visibility: "public" | "private";
  createdAt: string;
  updatedAt: string;
};

export type ExperiencePayload = {
  title: string;
  summary: string;
  body: string;
  imageUrls: string[];
  imageAlts?: string[];
  tags: string[];
  visibility: "public" | "private";
};
