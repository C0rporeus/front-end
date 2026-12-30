import { imageNameAlt } from "@/utils/content-images";
import { INPUT_LIMITS } from "@/utils/input-validation";
import { ToolInput } from "./ToolInput";
import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { createLowlight } from "lowlight";
import typescript from "highlight.js/lib/languages/typescript";
import javascript from "highlight.js/lib/languages/javascript";
import go from "highlight.js/lib/languages/go";
import python from "highlight.js/lib/languages/python";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import sql from "highlight.js/lib/languages/sql";
import xml from "highlight.js/lib/languages/xml";
import css from "highlight.js/lib/languages/css";
import yaml from "highlight.js/lib/languages/yaml";
import markdown from "highlight.js/lib/languages/markdown";
import rust from "highlight.js/lib/languages/rust";
import csharp from "highlight.js/lib/languages/csharp";
import java from "highlight.js/lib/languages/java";
import powershell from "highlight.js/lib/languages/powershell";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";

const lowlight = createLowlight();
lowlight.register("typescript", typescript);
lowlight.register("javascript", javascript);
lowlight.register("go", go);
lowlight.register("python", python);
lowlight.register("bash", bash);
lowlight.register("shell", bash);
lowlight.register("json", json);
lowlight.register("sql", sql);
lowlight.register("xml", xml);
lowlight.register("html", xml);
lowlight.register("css", css);
lowlight.register("yaml", yaml);
lowlight.register("markdown", markdown);
lowlight.register("rust", rust);
lowlight.register("csharp", csharp);
lowlight.register("java", java);
lowlight.register("powershell", powershell);

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  onUploadImage?: (file: File) => Promise<string>;
};

type ToolbarButtonProps = {
  label: string;
  active?: boolean;
  onClick: () => void;
};

type ImageTab = "url" | "file";

const ToolbarButton = ({ label, active, onClick }: ToolbarButtonProps) => (
  <button
    type="button"
    className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
      active
        ? "bg-brand-600/35 text-text-primary"
        : "text-text-secondary hover:bg-slate-700/60 hover:text-text-primary"
    }`}
    onMouseDown={(e) => {
      e.preventDefault();
      onClick();
    }}
  >
    {label}
  </button>
);

const ImagePopover = ({
  anchorRef,
  onInsert,
  selected,
  onClose,
  onUploadImage,
}: {
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  onInsert: (url: string, alt: string) => void;
  selected?: { src: string; alt?: string };
  onClose: () => void;
  onUploadImage?: (file: File) => Promise<string>;
}) => {
  const [tab, setTab] = useState<ImageTab>("url");
  const [url, setUrl] = useState(selected?.src ?? "");
  const [alt, setAlt] = useState(selected?.alt ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPosition({ top: rect.bottom + 4, left: rect.left });
    }
  }, [anchorRef]);

  useEffect(() => {
    if (tab === "url") {
      inputRef.current?.focus();
    }
  }, [tab]);

  const stableClose = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current && !popoverRef.current.contains(target) &&
        anchorRef.current && !anchorRef.current.contains(target)
      ) {
        stableClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") stableClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [stableClose, anchorRef]);

  const handleUrlSubmit = () => {
    const trimmed = url.trim();
    if (trimmed) {
      onInsert(trimmed, alt.trim() || imageNameAlt(trimmed));
    }
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadImage) return;
    e.target.value = "";
    setUploadError("");
    setUploading(true);
    try {
      const resultUrl = await onUploadImage(file);
      onInsert(resultUrl, alt.trim() || imageNameAlt(file.name));
      onClose();
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "No fue posible subir la imagen");
    } finally {
      setUploading(false);
    }
  };

  const hasUpload = Boolean(onUploadImage);

  return createPortal(
    <div
      ref={popoverRef}
      className="fixed z-50 w-80 rounded-lg border border-slate-600 bg-surface-800/95 p-3 shadow-xl backdrop-blur-xs"
      style={{ top: position.top, left: position.left }}
    >
      {hasUpload && !selected && (
        <div className="mb-3 flex rounded border border-slate-700 text-xs">
          <button
            type="button"
            className={`flex-1 rounded-l py-1.5 font-medium transition-colors ${
              tab === "url"
                ? "bg-indigo-700 text-white"
                : "text-text-secondary hover:bg-slate-700/60 hover:text-text-primary"
            }`}
            onClick={() => setTab("url")}
          >
            Por URL
          </button>
          <button
            type="button"
            className={`flex-1 rounded-r py-1.5 font-medium transition-colors ${
              tab === "file"
                ? "bg-indigo-700 text-white"
                : "text-text-secondary hover:bg-slate-700/60 hover:text-text-primary"
            }`}
            onClick={() => setTab("file")}
          >
            Subir archivo
          </button>
        </div>
      )}

      <label className="mb-3 block text-xs font-medium text-text-secondary">
        Texto alternativo
        <ToolInput
          className="mt-1 w-full text-sm"
          maxLength={INPUT_LIMITS.imageAlt}
          value={alt}
          disabled={uploading}
          placeholder={tab === "url" && imageNameAlt(url) || "Se usará el nombre del archivo"}
          onChange={(event) => setAlt(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (tab === "url") handleUrlSubmit();
            }
          }}
        />
      </label>

      {tab === "url" && (
        <>
          <p className="mb-2 text-xs font-medium text-text-secondary">URL de la imagen</p>
          <input
            ref={inputRef}
            type="url"
            readOnly={Boolean(selected)}
            data-testid="image-url-input"
            className="mb-3 w-full rounded border border-slate-600 bg-surface-900/85 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand-400/70 focus:outline-hidden"
            placeholder="https://ejemplo.com/imagen.png"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleUrlSubmit();
              }
            }}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded px-3 py-1.5 text-xs text-text-secondary hover:bg-slate-700/60 hover:text-text-primary"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
              onClick={handleUrlSubmit}
            >
              {selected ? "Guardar texto" : "Insertar"}
            </button>
          </div>
        </>
      )}

      {tab === "file" && (
        <>
          <p className="mb-2 text-xs font-medium text-text-secondary">
            Sube una imagen (JPEG, PNG, GIF o WebP · máx. 5 MB)
          </p>
          {uploadError && (
            <p className="mb-2 text-xs text-red-400">{uploadError}</p>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            data-testid="image-file-input"
            disabled={uploading}
            className="mb-3 w-full rounded border border-dashed border-slate-500 bg-surface-900/65 p-2 text-xs text-text-secondary file:mr-2 file:rounded file:border-0 file:bg-brand-600/35 file:px-2 file:py-1 file:text-text-primary disabled:opacity-60"
            onChange={handleFileChange}
          />
          {uploading && (
            <p className="mb-2 text-xs text-text-muted">Subiendo imagen…</p>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              className="rounded px-3 py-1.5 text-xs text-text-secondary hover:bg-slate-700/60 hover:text-text-primary"
              onClick={onClose}
              disabled={uploading}
            >
              Cancelar
            </button>
          </div>
        </>
      )}
    </div>,
    document.body,
  );
};

const Toolbar = ({
  editor,
  onUploadImage,
}: {
  editor: Editor;
  onUploadImage?: (file: File) => Promise<string>;
}) => {
  const [showImagePopover, setShowImagePopover] = useState(false);
  const imageButtonRef = useRef<HTMLButtonElement>(null);

  const selected = showImagePopover && editor.isActive("image")
    ? editor.getAttributes("image") as { src: string; alt?: string }
    : undefined;

  const insertImage = (url: string, alt: string) => {
    const chain = editor.chain().focus();
    if (selected) {
      chain.updateAttributes("image", { alt: alt || null }).run();
    } else {
      chain.setImage({ src: url, alt: alt || undefined }).run();
    }
  };

  return (
    <div className="sticky top-[72px] z-40 flex flex-wrap gap-1 rounded-t border-b border-slate-600 bg-surface-900/95 px-2 py-1.5 backdrop-blur-xs">
      <ToolbarButton
        label="B"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      />
      <ToolbarButton
        label="I"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      />
      <ToolbarButton
        label="U"
        active={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      />
      <ToolbarButton
        label="S"
        active={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      />

      <span className="mx-1 border-l border-slate-600/60" />

      <ToolbarButton
        label="H2"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      />
      <ToolbarButton
        label="H3"
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      />

      <span className="mx-1 border-l border-slate-600/60" />

      <ToolbarButton
        label="Lista"
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      />
      <ToolbarButton
        label="Num"
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      />
      <ToolbarButton
        label="Cita"
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      />

      <span className="mx-1 border-l border-slate-600/60" />

      <ToolbarButton
        label="Izq"
        active={editor.isActive({ textAlign: "left" })}
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
      />
      <ToolbarButton
        label="Centro"
        active={editor.isActive({ textAlign: "center" })}
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
      />
      <ToolbarButton
        label="Der"
        active={editor.isActive({ textAlign: "right" })}
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
      />

      <span className="mx-1 border-l border-slate-600/60" />

      <ToolbarButton
        label="</>"
        active={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
      />
      <ToolbarButton
        label="{ }"
        active={editor.isActive("codeBlock")}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      />

      <span className="mx-1 border-l border-slate-600/60" />

      <button
        ref={imageButtonRef}
        type="button"
        data-testid="toolbar-image-button"
        className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
          showImagePopover
            ? "bg-brand-600/35 text-text-primary"
            : "text-text-secondary hover:bg-slate-700/60 hover:text-text-primary"
        }`}
        onMouseDown={(e) => {
          e.preventDefault();
          setShowImagePopover((prev) => !prev);
        }}
      >
        {editor.isActive("image") ? "Editar imagen" : "Imagen"}
      </button>
      {showImagePopover && (
        <ImagePopover
          anchorRef={imageButtonRef}
          selected={selected}
          onInsert={insertImage}
          onClose={() => setShowImagePopover(false)}
          onUploadImage={onUploadImage}
        />
      )}

      <span className="mx-1 border-l border-slate-600/60" />

      <ToolbarButton
        label="Deshacer"
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolbarButton
        label="Rehacer"
        onClick={() => editor.chain().focus().redo().run()}
      />
    </div>
  );
};

const RichTextEditor = ({
  value,
  onChange,
  placeholder,
  onUploadImage,
}: RichTextEditorProps) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: false,
      }),
      CodeBlockLowlight.configure({ lowlight, defaultLanguage: "typescript" }),
      ImageExtension.configure({ inline: false, allowBase64: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({
        placeholder: placeholder ?? "Escribe el contenido...",
      }),
    ],
    immediatelyRender: false,
    content: value,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose-dark min-h-[160px] p-3 outline-hidden text-text-primary",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div className="rounded border border-slate-600 bg-surface-900/85">
      <Toolbar editor={editor} onUploadImage={onUploadImage} />
      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;
