import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const mockImages = [
  'https://image.tmdb.org/t/p/w200/nJUHX3XL1jMkk8honUZnUmudFb9.jpg',
  'https://image.tmdb.org/t/p/w200/hYqOjJ7Gh1fbqXrxlIao1g8ZehF.jpg',
  'https://image.tmdb.org/t/p/w200/vQWk5YCbZzZCQHuUPbyEhn25kX4.jpg',
  'https://image.tmdb.org/t/p/w200/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
  'https://image.tmdb.org/t/p/w200/AtsgWhDnHTq68L0lLsUrCnM7TjG.jpg',
  'https://image.tmdb.org/t/p/w200/xVKQow3wTioKlyyS6C86XnJpxkH.jpg',
  'https://image.tmdb.org/t/p/w200/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
  'https://image.tmdb.org/t/p/w200/yF1eOkaYvwiORauRCPWznV9xVvi.jpg',
  'https://image.tmdb.org/t/p/w200/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg',
  'https://image.tmdb.org/t/p/w200/c24sv2weTHPsmDa7jEMN0m2P3RT.jpg',
  'https://image.tmdb.org/t/p/w200/4nssGWxTeyDOPzWfE58D2pXfG7b.jpg',
  'https://image.tmdb.org/t/p/w200/gEu2QniE6OMKgIQweDOKcHIQcmH.jpg',
];

const POSTER_W = 68;
const POSTER_H = 100;
const GAP = 8;
const COLUMNS = 20;
const OFFSETS = [-20, -60, -10, -45, -70, -25, -50, -15, -40, -30, -55, -20, -65, -35, -10, -50, -30, -45, -20, -60];

// ✅ Exact pixel width needed for all columns to render
const GRID_WIDTH = COLUMNS * (POSTER_W + GAP);

const CTASection = () => {
  const { user, setIsAuthModalOpen, setIsSubModalOpen } = useContext(AuthContext);
  const navigate = useNavigate();

  const columnImages = Array.from({ length: COLUMNS }, (_, col) =>
    Array.from({ length: 8 }, (_, row) => mockImages[(col * 3 + row) % mockImages.length])
  );

  return (
    <section className="py-16 px-8 max-w-[1400px] mx-auto w-full mb-12">
      <div
        className="relative w-full rounded-2xl overflow-hidden border border-border-card bg-[#0F0F0F]"
        style={{ minHeight: '200px' }}
      >
        {/* ✅ Width is now exact pixels, not a percentage — no columns ever get cut off */}
        <div
          className="absolute"
          style={{
            top: '-40%',
            left: '-5%',
            width: `${GRID_WIDTH}px`,   // exact px, not 110%
            height: '180%',
            transform: 'rotate(-6deg)',
            opacity: 0.4,
          }}
        >
          {columnImages.map((imgs, colIdx) => {
            const leftPos = colIdx * (POSTER_W + GAP);
            return (
              <div
                key={colIdx}
                className="absolute flex flex-col"
                style={{
                  left: `${leftPos}px`,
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
            );
          })}
        </div>

        {/* Left-to-right dark fade */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background: 'linear-gradient(to right, #0F0F0F 25%, #0F0F0Fdd 45%, #0F0F0F66 62%, #0F0F0F22 80%, transparent 100%)',
          }}
        />
        {/* Top/bottom fade */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background: 'linear-gradient(to bottom, #0F0F0F88 0%, transparent 30%, transparent 70%, #0F0F0F88 100%)',
          }}
        />

        {/* Content */}
        <div className="relative z-20 flex flex-col md:flex-row items-center justify-between p-8 md:p-16 text-center md:text-left">
          <div className="max-w-2xl mb-8 md:mb-0">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
              Start your free trial today!
            </h2>
            <p className="text-text-muted text-sm md:text-base leading-relaxed">
              This is a clear and concise call to action that encourages users to sign up for a free trial of StreamVibe.
            </p>
          </div>

          <div className="shrink-0">
            <button
              onClick={() => {
                if (!user) setIsAuthModalOpen(true);
                else if (!user.subscription?.isActive) setIsSubModalOpen(true);
                else navigate('/movies');
              }}
              className="bg-brand-red hover:bg-red-700 text-white font-semibold py-4 px-8 rounded-lg shadow-lg transition-transform hover:scale-105 active:scale-95 whitespace-nowrap"
            >
              Start a Free Trial
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;


