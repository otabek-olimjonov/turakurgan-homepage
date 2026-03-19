import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import Typography from '@tiptap/extension-typography';
import Youtube from '@tiptap/extension-youtube';
import {
  Bold, Italic, UnderlineIcon, Strikethrough, Highlighter,
  Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Code, Minus,
  ImageIcon, Youtube as YoutubeIcon, TableIcon,
  AlignLeft, AlignCenter, AlignRight,
  Link as LinkIcon, Unlink as LinkOff,
  Undo2, Redo2,
} from 'lucide-react';
import { uploadContentImage } from '@/lib/uploadContentImage';
import { cn } from '@/lib/utils';

interface TipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  bucket?: string;
}

const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width:   { default: null },
      height:  { default: null },
      alt:     { default: '' },
      loading: { default: 'lazy' },
    };
  },
});

function ToolbarButton({
  onClick, active = false, disabled = false, title, children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'rounded p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40',
        active && 'bg-primary/10 text-primary'
      )}
    >
      {children}
    </button>
  );
}

export default function TipTapEditor({ content, onChange, placeholder, bucket = 'post-content' }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      CustomImage.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-primary underline' } }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder: placeholder || 'Maqola matnini shu yerga yozing...' }),
      CharacterCount,
      Typography,
      Youtube.configure({ controls: true }),
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'tiptap prose prose-lg max-w-none p-4 min-h-[400px] focus:outline-none',
      },
      handleDrop(view, event) {
        const files = Array.from(event.dataTransfer?.files ?? []).filter(f => f.type.startsWith('image/'));
        if (!files.length) return false;
        event.preventDefault();
        files.forEach(async (file) => {
          const url = await uploadContentImage(file, bucket);
          const { schema } = view.state;
          const node = schema.nodes.image.create({ src: url, alt: file.name, loading: 'lazy' });
          view.dispatch(view.state.tr.replaceSelectionWith(node));
        });
        return true;
      },
      handlePaste(view, event) {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imgItem = items.find(i => i.type.startsWith('image/'));
        if (!imgItem) return false;
        event.preventDefault();
        const file = imgItem.getAsFile();
        if (!file) return false;
        uploadContentImage(file, bucket).then(url => {
          const { schema } = view.state;
          const node = schema.nodes.image.create({ src: url, alt: 'rasm', loading: 'lazy' });
          view.dispatch(view.state.tr.replaceSelectionWith(node));
        });
        return true;
      },
    },
  });

  if (!editor) return null;

  function insertImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const url = await uploadContentImage(file, bucket);
      editor?.chain().focus().setImage({ src: url, alt: file.name, loading: 'lazy' }).run();
    };
    input.click();
  }

  function insertYoutube() {
    const url = window.prompt('YouTube URL ni kiriting:');
    if (url) editor.chain().focus().setYoutubeVideo({ src: url }).run();
  }

  function insertTable() {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }

  function setLink() {
    const prev = editor.getAttributes('link').href;
    const url = window.prompt('Havola URLni kiriting:', prev);
    if (url === null) return;
    if (url === '') { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }

  const groups: JSX.Element[][] = [
    // Text style
    [
      <ToolbarButton key="bold" title="Qalin" onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')}><Bold size={15} /></ToolbarButton>,
      <ToolbarButton key="italic" title="Kursiv" onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')}><Italic size={15} /></ToolbarButton>,
      <ToolbarButton key="underline" title="Tagiga chiziq" onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')}><UnderlineIcon size={15} /></ToolbarButton>,
      <ToolbarButton key="strike" title="Ustiga chiziq" onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')}><Strikethrough size={15} /></ToolbarButton>,
      <ToolbarButton key="highlight" title="Belgilash" onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive('highlight')}><Highlighter size={15} /></ToolbarButton>,
    ],
    // Headings
    [
      <ToolbarButton key="h1" title="Sarlavha 1" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })}><Heading1 size={15} /></ToolbarButton>,
      <ToolbarButton key="h2" title="Sarlavha 2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })}><Heading2 size={15} /></ToolbarButton>,
      <ToolbarButton key="h3" title="Sarlavha 3" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })}><Heading3 size={15} /></ToolbarButton>,
    ],
    // Lists & blocks
    [
      <ToolbarButton key="ul" title="Tartibsiz ro'yxat" onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')}><List size={15} /></ToolbarButton>,
      <ToolbarButton key="ol" title="Tartibli ro'yxat" onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')}><ListOrdered size={15} /></ToolbarButton>,
      <ToolbarButton key="blockquote" title="Iqtibos" onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')}><Quote size={15} /></ToolbarButton>,
      <ToolbarButton key="code" title="Kod bloki" onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')}><Code size={15} /></ToolbarButton>,
      <ToolbarButton key="hr" title="Gorizontal chiziq" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus size={15} /></ToolbarButton>,
    ],
    // Align
    [
      <ToolbarButton key="left" title="Chap" onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })}><AlignLeft size={15} /></ToolbarButton>,
      <ToolbarButton key="center" title="Markazda" onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })}><AlignCenter size={15} /></ToolbarButton>,
      <ToolbarButton key="right" title="O'ng" onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })}><AlignRight size={15} /></ToolbarButton>,
    ],
    // Media & links
    [
      <ToolbarButton key="image" title="Rasm qo'shish" onClick={insertImage}><ImageIcon size={15} /></ToolbarButton>,
      <ToolbarButton key="youtube" title="YouTube video" onClick={insertYoutube}><YoutubeIcon size={15} /></ToolbarButton>,
      <ToolbarButton key="table" title="Jadval" onClick={insertTable}><TableIcon size={15} /></ToolbarButton>,
      <ToolbarButton key="link" title="Havola" onClick={setLink} active={editor.isActive('link')}><LinkIcon size={15} /></ToolbarButton>,
      <ToolbarButton key="unlink" title="Havolani olib tashlash" onClick={() => editor.chain().focus().unsetLink().run()} disabled={!editor.isActive('link')}><LinkOff size={15} /></ToolbarButton>,
    ],
    // History
    [
      <ToolbarButton key="undo" title="Bekor qilish" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}><Undo2 size={15} /></ToolbarButton>,
      <ToolbarButton key="redo" title="Qaytarish" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}><Redo2 size={15} /></ToolbarButton>,
    ],
  ];

  const charCount = editor.storage.characterCount?.characters?.() ?? 0;

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-2 py-1.5">
        {groups.map((group, gi) => (
          <span key={gi} className="flex items-center">
            {gi > 0 && <span className="mx-1 h-5 w-px bg-gray-300" />}
            {group}
          </span>
        ))}
      </div>

      {/* Editor canvas */}
      <EditorContent editor={editor} />

      {/* Footer */}
      <div className="border-t border-gray-100 px-4 py-1.5 text-xs text-gray-400 text-right">
        {charCount.toLocaleString()} belgi
      </div>
    </div>
  );
}
