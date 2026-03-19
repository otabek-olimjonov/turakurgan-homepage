import { useState } from 'react';
import { Send, Facebook, Twitter, Link2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ShareButtonsProps {
  url: string;
  title: string;
  className?: string;
}

export default function ShareButtons({ url, title, className }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const encoded = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      href: `https://t.me/share/url?url=${encoded}&text=${encodedTitle}`,
      label: 'Telegram',
      icon: Send,
      bg: 'bg-[#2CA5E0] hover:bg-[#1a96d1]',
    },
    {
      href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      label: 'Facebook',
      icon: Facebook,
      bg: 'bg-[#1877F2] hover:bg-[#0d6ce0]',
    },
    {
      href: `https://twitter.com/intent/tweet?url=${encoded}&text=${encodedTitle}`,
      label: 'X (Twitter)',
      icon: Twitter,
      bg: 'bg-black hover:bg-gray-800',
    },
  ];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback — silently ignore
    }
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} aria-label="Ulashish">
      <span className="text-sm font-medium text-gray-600">Ulashish:</span>
      {links.map(({ href, label, icon: Icon, bg }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label}da ulashish`}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-white transition-colors',
            bg
          )}
        >
          <Icon size={13} />
          {label}
        </a>
      ))}
      <button
        onClick={handleCopy}
        aria-label="Linkni nusxalash"
        className={cn(
          'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all',
          copied
            ? 'border-secondary bg-secondary/10 text-secondary'
            : 'border-gray-300 text-gray-600 hover:border-primary hover:text-primary'
        )}
      >
        {copied ? <Check size={13} /> : <Link2 size={13} />}
        {copied ? 'Nusxalandi!' : 'Nusxalash'}
      </button>
    </div>
  );
}
