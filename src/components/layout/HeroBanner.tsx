import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HeroSlide {
  imageUrl: string;
  titleUz: string;
  titleRu?: string;
  titleEn?: string;
  subtitleUz?: string;
  subtitleRu?: string;
  subtitleEn?: string;
  linkUrl?: string;
}

interface HeroBannerProps {
  slides: HeroSlide[];
}

export default function HeroBanner({ slides }: HeroBannerProps) {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  const total = slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (animating || index === current) return;
      setAnimating(true);
      setCurrent((index + total) % total);
      setTimeout(() => setAnimating(false), 600);
    },
    [animating, current, total],
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  // Auto-advance every 6 seconds
  useEffect(() => {
    if (total <= 1) return;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next, total]);

  if (!total) return null;

  const slide = slides[current];

  const title =
    (lang === 'ru' ? slide.titleRu : lang === 'en' ? slide.titleEn : null) ||
    slide.titleUz;

  const subtitle =
    (lang === 'ru'
      ? slide.subtitleRu
      : lang === 'en'
        ? slide.subtitleEn
        : null) || slide.subtitleUz;

  return (
    <section className="relative h-[75vh] min-h-[480px] w-full overflow-hidden">
      {/* Background layers — one per slide for crossfade */}
      {slides.map((s, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={cn(
            'absolute inset-0 transition-opacity duration-700',
            i === current ? 'opacity-100' : 'opacity-0',
          )}
        >
          {s.imageUrl ? (
            <img
              src={s.imageUrl}
              alt=""
              loading={i === 0 ? 'eager' : 'lazy'}
              className="h-full w-full object-cover"
            />
          ) : (
            /* Gradient fallback when no image is set */
            <div className="h-full w-full bg-gradient-to-br from-[#1a5276] via-[#1a6b9a] to-[#27ae60]" />
          )}
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/10" />
        </div>
      ))}

      {/* Content */}
      <div className="container-custom relative flex h-full flex-col items-center justify-center text-center text-white">
        <div
          key={current}
          className="animate-fade-in-up max-w-3xl px-4"
        >
          {/* Official badge */}
          <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-medium uppercase tracking-widest backdrop-blur-sm">
            {t('home.hero_badge')}
          </span>

          <h1 className="mb-4 text-3xl font-extrabold leading-tight drop-shadow-lg sm:text-4xl lg:text-5xl">
            {title}
          </h1>

          {subtitle && (
            <p className="mb-6 text-base text-white/85 drop-shadow sm:text-lg">
              {subtitle}
            </p>
          )}

          {slide.linkUrl && (
            <Link
              to={slide.linkUrl}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary shadow-lg transition hover:bg-white/90 hover:shadow-xl"
            >
              {t('common.readMore')} <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>

      {/* Prev / Next arrows — only shown when more than 1 slide */}
      {total > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white backdrop-blur-sm transition hover:bg-black/50"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white backdrop-blur-sm transition hover:bg-black/50"
          >
            <ChevronRight size={24} />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  i === current
                    ? 'w-6 bg-white'
                    : 'w-2 bg-white/50 hover:bg-white/75',
                )}
              />
            ))}
          </div>
        </>
      )}

      {/* Progress bar */}
      {total > 1 && (
        <div className="absolute bottom-0 left-0 h-[3px] w-full bg-white/20">
          <div
            key={current}
            className="h-full bg-white/60"
            style={{ animation: 'progress 6s linear forwards' }}
          />
        </div>
      )}
    </section>
  );
}
