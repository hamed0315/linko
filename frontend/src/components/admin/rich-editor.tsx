
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/api/upload";
import { PROSE_CLASSES } from "@/lib/prose-classes";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  List, ListOrdered, Quote, Code, Heading1, Heading2, Heading3,
  Link as LinkIcon, Image as ImageIcon, Table as TableIcon,
  Undo, Redo, Loader2, AlignRight, AlignLeft, AlignCenter,
} from "lucide-react";

interface Props {
  value: string;
  onChange: (html: string) => void;
}

export function RichEditor({ value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      Image,
      Placeholder.configure({
        placeholder: "متن مقاله را اینجا بنویسید...",
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        dir: "rtl",
        class: "blog-content " + " focus:outline-none min-h-[500px] p-4 md:p-6",
      },
    },
  });

  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt("آدرس لینک:");
    if (url) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  };

  const removeLink = () => {
    editor.chain().focus().unsetLink().run();
  };

  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const result = await uploadImage(file);
      editor.chain().focus().setImage({ src: result.url }).run();
    } catch (e: any) {
      alert("خطا در آپلود عکس: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const Btn = ({
    onClick,
    active,
    children,
    title,
  }: {
    onClick: () => void;
    active?: boolean;
    children: React.ReactNode;
    title?: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`w-8 h-8 rounded-md flex items-center justify-center transition ${
        active
          ? "bg-[#10B981] text-white"
          : "text-[#A39A8E] hover:bg-white/[0.06] hover:text-[#F5F1EC]"
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="rounded-xl border border-border bg-background overflow-hidden">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 p-2 border-b border-border bg-card/95 backdrop-blur">
        <Btn onClick={() => editor.chain().focus().undo().run()} title="Undo">
          <Undo className="w-4 h-4" />
        </Btn>
        <Btn onClick={() => editor.chain().focus().redo().run()} title="Redo">
          <Redo className="w-4 h-4" />
        </Btn>

        <div className="w-px h-5 bg-border mx-1" />

        <Btn
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          active={editor.isActive("heading", { level: 1 })}
          title="H1"
        >
          <Heading1 className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive("heading", { level: 2 })}
          title="H2"
        >
          <Heading2 className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive("heading", { level: 3 })}
          title="H3"
        >
          <Heading3 className="w-4 h-4" />
        </Btn>

        <div className="w-px h-5 bg-border mx-1" />

        <Btn
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={editor.isActive("underline")}
          title="Underline"
        >
          <UnderlineIcon className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive("strike")}
          title="Strike"
        >
          <Strikethrough className="w-4 h-4" />
        </Btn>

        <div className="w-px h-5 bg-border mx-1" />

        <Btn
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          title="لیست"
        >
          <List className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          title="لیست شماره‌دار"
        >
          <ListOrdered className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          title="نقل قول"
        >
          <Quote className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          active={editor.isActive("codeBlock")}
          title="کد"
        >
          <Code className="w-4 h-4" />
        </Btn>

        <div className="w-px h-5 bg-border mx-1" />

        <Btn onClick={addLink} active={editor.isActive("link")} title="لینک">
          <LinkIcon className="w-4 h-4" />
        </Btn>
        {editor.isActive("link") && (
          <Btn onClick={removeLink} title="حذف لینک">
            <span className="text-xs">×</span>
          </Btn>
        )}

        <Btn onClick={() => fileRef.current?.click()} title="افزودن عکس">
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ImageIcon className="w-4 h-4" />
          )}
        </Btn>

        <Btn onClick={insertTable} title="جدول">
          <TableIcon className="w-4 h-4" />
        </Btn>

        <div className="w-px h-5 bg-border mx-1" />

        <Btn
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          active={editor.isActive({ textAlign: "right" })}
          title="راست‌چین"
        >
          <AlignRight className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          active={editor.isActive({ textAlign: "center" })}
          title="وسط"
        >
          <AlignCenter className="w-4 h-4" />
        </Btn>
        <Btn
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          active={editor.isActive({ textAlign: "left" })}
          title="چپ‌چین"
        >
          <AlignLeft className="w-4 h-4" />
        </Btn>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleImageUpload(f);
            e.target.value = "";
          }}
        />
      </div>

      {/* Editor */}
      <EditorContent editor={editor} />

      {/* Table context menu */}
      {editor.isActive("table") && (
        <div className="flex flex-wrap gap-1 p-2 border-t border-border bg-muted/30 text-[10px]">
          <button
            type="button"
            onClick={() => editor.chain().focus().addColumnAfter().run()}
            className="px-2 py-1 rounded hover:bg-muted"
          >
            + ستون
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().addRowAfter().run()}
            className="px-2 py-1 rounded hover:bg-muted"
          >
            + ردیف
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteColumn().run()}
            className="px-2 py-1 rounded hover:bg-muted text-red-400"
          >
            − ستون
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteRow().run()}
            className="px-2 py-1 rounded hover:bg-muted text-red-400"
          >
            − ردیف
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteTable().run()}
            className="px-2 py-1 rounded hover:bg-muted text-red-400"
          >
            حذف جدول
          </button>
        </div>
      )}
    </div>
  );
}
