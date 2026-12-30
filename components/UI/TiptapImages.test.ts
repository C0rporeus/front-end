import Image from "@tiptap/extension-image";
import { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { imageNameAlt } from "@/utils/content-images";

it("conserva y edita el alt de una imagen al reabrir el HTML en Tiptap", () => {
  const editor = new Editor({
    extensions: [StarterKit, Image.configure({ inline: false, allowBase64: false })],
  });
  try {
    const src = "https://cdn.test/portada.png?x=1&y=2";
    editor.commands.setImage({ src, alt: imageNameAlt("foto_imagen_gitops.png") });
    editor.commands.setContent(editor.getHTML());
    const image = editor.view.dom.querySelector("img");
    expect(image).toHaveAttribute("alt", "foto imagen gitops");
    expect(image).toHaveAttribute("src", src);

    editor.commands.setNodeSelection(0);
    editor.commands.updateAttributes("image", { alt: "CI & CD" });
    expect(editor.getHTML()).toContain('alt="CI &amp; CD"');
    expect(editor.view.dom.querySelectorAll("img")).toHaveLength(1);
  } finally {
    editor.destroy();
  }
});
