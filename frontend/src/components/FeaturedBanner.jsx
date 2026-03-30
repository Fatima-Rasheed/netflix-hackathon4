import React, { useState, useEffect, useCallback } from 'react';
import { Play, Plus, ThumbsUp, VolumeX } from 'lucide-react';

const SLIDES = [
  {
    image: 'https://image.tmdb.org/t/p/original/orjiB3oUIsyz60hoEqkiGpy5CeO.jpg',
    title: 'Avengers: Endgame',
    description: 'With the help of remaining allies, the Avengers assemble once more in order to reverse Thanos\' actions and restore balance to the universe.',
  },
  {
    image: 'https://image.tmdb.org/t/p/original/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    title: 'Shadow Protocol',
    description: 'A deep-cover operative uncovers a conspiracy that reaches the highest levels of government, forcing her to choose between loyalty and the truth.',
  },
  {
    image: 'https://image.tmdb.org/t/p/original/hYqOjJ7Gh1fbqXrxlIao1g8ZehF.jpg',
    title: 'Neon City',
    description: 'In a sprawling metropolis powered by neural networks, one engineer discovers the city itself is alive — and hungry.',
  },
  {
    image: 'https://image.tmdb.org/t/p/original/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    title: 'The Last Signal',
    description: 'When a lighthouse keeper intercepts a distress call from a vessel that vanished fifty years ago, the line between past and present collapses.',
  },
  {
    image: 'https://image.tmdb.org/t/p/original/nJUHX3XL1jMkk8honUZnUmudFb9.jpg',
    title: 'Hyper Drive',
    description: 'Street racer turned covert courier must outrun a global syndicate across six continents in 72 hours.',
  },
];

const AUTO_PLAY_MS = 5000;

const FeaturedBanner = () => {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => {
    setCurrent(c => (c + 1) % SLIDES.length);
  }, []);

  useEffect(() => {
    const t = setInterval(next, AUTO_PLAY_MS);
    return () => clearInterval(t);
  }, [next]);

  const slide = SLIDES[current];

  return (
    <div className="relative w-full h-[500px] md:h-[800px]  overflow-hidden">
      {/* Background Image — swaps every 5s */}
      <img
        key={current}
        src={slide.image}
        alt={slide.title}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ animation: 'bannerFade 0.8s ease both' }}
      />

      <style>{`
        @keyframes bannerFade {
          from { opacity: 0; transform: scale(1.04); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Dark overlay gradients — exactly as before */}
      <div className="absolute inset-0 bg-gradient-to-t from-bg-main via-bg-main/40 to-transparent z-10" />
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-bg-main to-transparent z-10" />

      {/* Content — exactly as before, title & description now come from slide */}
      <div className="absolute bottom-16 left-0 right-0 z-20 flex flex-col items-center justify-end h-full px-4 text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 drop-shadow-lg">
          {slide.title}
        </h1>
        <p className="text-text-muted text-sm md:text-base max-w-3xl mb-8 leading-relaxed drop-shadow">
          {slide.description}
        </p>

        <div className="flex items-center gap-4">
          <button className="bg-brand-red hover:bg-red-700 text-white font-semibold py-3 px-8 rounded-lg flex items-center gap-2 transition-all shadow-lg">
            <Play fill="currentColor" size={20} />
            Play Now
          </button>

          <div className="flex gap-4">
            <button className="bg-bg-card border border-border-card text-white p-3 rounded-lg hover:bg-bg-card-hover transition-colors">
              <Plus size={20} />
            </button>
            <button className="bg-bg-card border border-border-card text-white p-3 rounded-lg hover:bg-bg-card-hover transition-colors">
              <ThumbsUp size={20} />
            </button>
            <button className="bg-bg-card border border-border-card text-white p-3 rounded-lg hover:bg-bg-card-hover transition-colors hidden md:block">
              <VolumeX size={20} />
            </button>
          </div>
        </div>

        {/* Dot indicators — only addition to original UI */}
        <div className="flex gap-2 mt-6">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              style={{
                width: i === current ? 20 : 7,
                height: 7,
                borderRadius: 99,
                border: 'none',
                cursor: 'pointer',
                background: i === current ? '#E50914' : 'rgba(255,255,255,0.35)',
                transition: 'all 0.3s ease',
                padding: 0,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeaturedBanner;