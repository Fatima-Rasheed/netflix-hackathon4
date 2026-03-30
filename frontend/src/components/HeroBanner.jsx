import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const mockImages = [
  'https://image.tmdb.org/t/p/w200/1E5baAaEse26fej7uHcjOgEE2t2.jpg',
  'https://image.tmdb.org/t/p/w200/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
  'https://image.tmdb.org/t/p/w200/AtsgWhDnHTq68L0lLsUrCnM7TjG.jpg',
  'https://image.tmdb.org/t/p/w200/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
  'https://image.tmdb.org/t/p/w200/8UlWHLMpgZm9bx6QYh0NFoq67TZ.jpg',
  'https://image.tmdb.org/t/p/w200/gEu2QniE6OMKgIQweDOKcHIQcmH.jpg',
  'https://image.tmdb.org/t/p/w200/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
  'https://image.tmdb.org/t/p/w200/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg',
  'https://image.tmdb.org/t/p/w200/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg',
  'https://image.tmdb.org/t/p/w200/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
  'https://image.tmdb.org/t/p/w200/ngl2FKBlU4fhbdsrtdom9LVLBXw.jpg',
  'https://image.tmdb.org/t/p/w200/AuGiPiGMYMkSosOJ3BQjDEAieCJ.jpg',
  'https://image.tmdb.org/t/p/w200/iuFNMS8vlzmxonBUtHMHpsHME8I.jpg',
  'https://image.tmdb.org/t/p/w200/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg',
  'https://image.tmdb.org/t/p/w200/yF1eOkaYvwiORauRCPWznV9xVvi.jpg',
];

const POSTER_W = 90;
const POSTER_H = 130;
const GAP = 8;
const COLUMNS = 16;
const OFFSETS = [-20, -80, -30, -60, -100, -40, -70, -15, -55, -90, -25, -65, -45, -110, -35, -75];

const BG = '#0f0f0f';

const HeroBanner = () => {
  const { user, setIsAuthModalOpen, setIsSubModalOpen } = useContext(AuthContext);
  const navigate = useNavigate();

  const columnImages = Array.from({ length: COLUMNS }, (_, col) =>
    Array.from({ length: 6 }, (_, row) => mockImages[(col * 2 + row) % mockImages.length])
  );

  const GRID_WIDTH = COLUMNS * (POSTER_W + GAP);

  return (
    <div className="relative w-full h-[600px] md:h-[800px] overflow-hidden">

      {/* ── Background Poster Grid ── */}
      <div
        className="absolute"
        style={{
          top: '-20%',
          left: '-2%',
          width: `${GRID_WIDTH}px`,
          height: '140%',
          opacity: 0.15,
        }}
      >
        {columnImages.map((imgs, colIdx) => (
          <div
            key={colIdx}
            className="absolute flex flex-col"
            style={{
              left: `${colIdx * (POSTER_W + GAP)}px`,
              top: `${OFFSETS[colIdx] || 0}px`,
              width: `${POSTER_W}px`,
              gap: `${GAP}px`,
            }}
          >
            {[...imgs, ...imgs, ...imgs].map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt=""
                aria-hidden="true"
                className="object-cover rounded-md"
                style={{ width: `${POSTER_W}px`, height: `${POSTER_H}px`, display: 'block' }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* ── Gradient Overlays ── */}
      <div className="absolute inset-0 z-10"
        style={{ background: `linear-gradient(to bottom, transparent 40%, ${BG} 100%)` }}
      />
      <div className="absolute top-0 inset-x-0 h-40 z-10"
        style={{ background: `linear-gradient(to bottom, ${BG}, transparent)` }}
      />
      <div className="absolute inset-0 z-10"
        style={{ background: `linear-gradient(to right, ${BG} 0%, transparent 12%, transparent 88%, ${BG} 100%)` }}
      />

      {/* ── Center Vector Logo (your Abstract_Design.png) ──
           Uses mix-blend-mode: luminosity so the poster grid shows THROUGH it,
           exactly like your screenshot                                          */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
        style={{ width: 300, height: 300 }}
      >
        <img
          src="src/assets/img.png"   // ← put your image in /public and update path
          alt=""
          aria-hidden="true"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            mixBlendMode: 'luminosity',  // ← makes poster grid visible through the shape
            opacity: 0.45,
          }}
        />
      </div>

      {/* ── Hero Content ── */}
      <div className="absolute bottom-10 left-0 right-0 z-20 flex flex-col items-center justify-end h-full px-4 text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white  mb-2">
          The Best Streaming Experience
        </h1>
        <p className="text-text-muted text-sm md:text-base max-w-3xl mb-4 leading-relaxed">
          StreamVibe is the best streaming experience for watching your favorite movies and shows
          on demand, anytime, anywhere. With StreamVibe, you can enjoy a wide variety of content,
          including the latest blockbusters, classic movies, popular TV shows, and more.
        </p>
        <button
          onClick={() => {
            if (!user) setIsAuthModalOpen(true);
            else if (!user.subscription?.isActive) setIsSubModalOpen(true);
            else navigate('/movies');
          }}
          className="bg-brand-red hover:bg-red-700 text-white font-semibold py-3 px-8 rounded-lg flex items-center gap-2 transition-all"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <polygon points="5,3 17,10 5,17" />
          </svg>
          Start Watching Now
        </button>
      </div>
    </div>
  );
};

export default HeroBanner;