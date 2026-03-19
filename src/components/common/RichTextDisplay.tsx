import { cn } from '@/lib/utils';

interface RichTextDisplayProps {
  html: string;
  className?: string;
}

export function RichTextDisplay({ html, className }: RichTextDisplayProps) {
  return (
    <div
      className={cn(
        // Tailwind Typography — headings, paragraphs, lists, blockquotes, tables, code
        'prose prose-lg max-w-none',
        // Custom heading colours
        'prose-headings:text-gray-900 prose-headings:font-semibold',
        // Link style
        'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
        // Inline image rules — responsive, centred, rounded
        'prose-img:rounded-xl prose-img:mx-auto prose-img:max-w-full prose-img:h-auto',
        // Ensure full column width on mobile; no overflow
        '[&_img]:w-full [&_img]:object-contain [&_figure]:mx-0',
        // Overflow guard
        'overflow-x-hidden',
        // Code blocks
        'prose-code:bg-gray-100 prose-code:px-1 prose-code:rounded prose-code:text-sm prose-code:before:content-none prose-code:after:content-none',
        // Blockquote accent
        'prose-blockquote:border-primary prose-blockquote:text-gray-600',
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
