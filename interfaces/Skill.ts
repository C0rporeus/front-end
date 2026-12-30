export type Skill = {
  id: string;
  title: string;
  summary: string;
  body: string;
  imageUrls: string[];
  imageAlts?: string[];
  /** Miniatura de la primera imagen; solo la envía el listado público. */
  thumbUrl?: string;
  tags: string[];
  visibility: "public" | "private";
  createdAt: string;
  updatedAt: string;
};

export type SkillPayload = {
  title: string;
  summary: string;
  body: string;
  imageUrls: string[];
  imageAlts?: string[];
  tags: string[];
  visibility: "public" | "private";
};
