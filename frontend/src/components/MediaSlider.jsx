import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, Play, Star } from 'lucide-react';

/* ── Inject styles ── */
const injectStyles = () => {
  if (document.getElementById('media-slider-styles')) return;
  const s = document.createElement('style');
  s.id = 'media-slider-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600&display=swap');

    @keyframes ms-fadeUp {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .ms-root { font-family: 'Outfit', sans-serif; }

    /* scrollable track */
    .ms-track {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      scroll-behavior: smooth;
      scrollbar-width: none;
      -ms-overflow-style: none;
      padding-bottom: 6px;
    }
    .ms-track::-webkit-scrollbar { display: none; }

    /* card */
    .ms-card {
      flex: 0 0 calc((100% - 5 * 12px) / 6);
      min-width: 130px;
      background: #111113;
      border: 1px solid #1c1c20;
      border-radius: 14px;
      padding: 10px;
      cursor: pointer;
      text-decoration: none;
      color: inherit;
      transition: border-color .22s, transform .22s, box-shadow .22s;
      animation: ms-fadeUp .45s cubic-bezier(.16,1,.3,1) both;
    }
    .ms-card:hover {
      border-color: rgba(229,9,20,.35);
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0,0,0,.55);
    }
    @media (max-width: 1100px) {
      .ms-card { flex: 0 0 calc((100% - 4 * 12px) / 5); }
    }
    @media (max-width: 768px) {
      .ms-card { flex: 0 0 calc((100% - 2 * 12px) / 3); }
    }

    /* poster */
    .ms-poster-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: 2/3;
      overflow: hidden;
      border-radius: 9px;
      margin-bottom: 10px;
      background: #1a1a1e;
    }
    .ms-poster-wrap img {
      width: 100%; height: 100%;
      object-fit: cover;
      transition: transform .4s cubic-bezier(.16,1,.3,1);
    }
    .ms-card:hover .ms-poster-wrap img { transform: scale(1.07); }

    /* play overlay */
    .ms-play-overlay {
      position: absolute; inset: 0;
      background: rgba(0,0,0,.5);
      display: flex; align-items: center; justify-content: center;
      opacity: 0;
      transition: opacity .22s;
      backdrop-filter: blur(2px);
    }
    .ms-card:hover .ms-play-overlay { opacity: 1; }
    .ms-play-circle {
      width: 46px; height: 46px; border-radius: 50%;
      background: #E50914;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 0 24px rgba(229,9,20,.55);
    }

    /* meta bar */
    .ms-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #0d0d0f;
      border: 1px solid #1c1c20;
      border-radius: 8px;
      padding: 7px 9px;
      font-size: 11px;
      color: rgba(255,255,255,.4);
    }
    .ms-meta-pill {
      display: flex; align-items: center; gap: 4px;
      background: #111113;
      border: 1px solid #222226;
      border-radius: 100px;
      padding: 3px 9px;
      font-size: 11px; font-weight: 500;
      color: rgba(255,255,255,.45);
    }

    /* arrow buttons */
    .ms-arrow {
      width: 38px; height: 38px; border-radius: 50%;
      background: #111113;
      border: 1px solid #222226;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      transition: background .18s, border-color .18s, transform .14s, box-shadow .18s;
      color: rgba(255,255,255,.5);
      flex-shrink: 0;
    }
    .ms-arrow:hover {
      background: #E50914;
      border-color: rgba(229,9,20,.4);
      color: #fff;
      transform: scale(1.08);
      box-shadow: 0 4px 16px rgba(229,9,20,.35);
    }
    .ms-arrow:disabled {
      opacity: .25;
      pointer-events: none;
    }

    /* dot indicators */
    .ms-dot {
      height: 3px; border-radius: 3px;
      border: none; cursor: pointer; padding: 0;
      transition: background .2s, width .25s;
    }
    .ms-dot.active   { background: #E50914; width: 18px; }
    .ms-dot.inactive { background: rgba(255,255,255,.2); width: 6px; }
    .ms-dot.inactive:hover { background: rgba(255,255,255,.5); }
  `;
  document.head.appendChild(s);
};
injectStyles();

/* ── Section label ── */
const SectionLabel = ({ text }) => (
  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
    <div style={{
      width:3, height:20,
      background:'linear-gradient(180deg,#E50914,transparent)',
      borderRadius:2,
    }}/>
    <span style={{
      fontFamily:"'Playfair Display',serif",
      fontSize:20, fontWeight:900,
      letterSpacing:'-.3px', color:'#fff',
    }}>{text}</span>
  </div>
);

/* ── Star rating ── */
const Stars = ({ count = 4 }) => (
  <div style={{ display:'flex', gap:2 }}>
    {[1,2,3,4,5].map(i => (
      <Star key={i} size={11}
        fill={i <= count ? '#E50914' : 'none'}
        color={i <= count ? '#E50914' : 'rgba(255,255,255,.2)'}
      />
    ))}
  </div>
);

/* ── MediaSlider ── */
const MediaSlider = ({ title, mediaList, showRatings = false }) => {
  const trackRef  = useRef(null);
  const [canLeft,  setCanLeft]  = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [dotIdx,   setDotIdx]   = useState(0);

  const DOTS = 5;

  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanLeft(scrollLeft > 4);
    setCanRight(scrollLeft < scrollWidth - clientWidth - 4);
    const maxScroll = scrollWidth - clientWidth;
    setDotIdx(Math.round((scrollLeft / (maxScroll || 1)) * (DOTS - 1)));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', onScroll, { passive:true });
    onScroll();
    return () => el.removeEventListener('scroll', onScroll);
  }, [onScroll]);

  const scroll = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.75;
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior:'smooth' });
  };

  const scrollToDot = (idx) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: (idx / (DOTS - 1)) * maxScroll, behavior:'smooth' });
  };

  if (!mediaList?.length) return null;

  return (
    <section
      className="ms-root"
      style={{ padding:'8px 0 24px', maxWidth:1400, margin:'0 auto', width:'100%', paddingLeft:32, paddingRight:32, boxSizing:'border-box' }}
    >
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <SectionLabel text={title} />

        {/* Controls */}
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          {/* Dot indicators */}
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            {Array.from({ length: DOTS }).map((_, i) => (
              <button
                key={i}
                className={`ms-dot ${i === dotIdx ? 'active' : 'inactive'}`}
                onClick={() => scrollToDot(i)}
                aria-label={`Scroll to position ${i + 1}`}
              />
            ))}
          </div>

          {/* Arrows */}
          <button className="ms-arrow" onClick={() => scroll('left')} disabled={!canLeft} aria-label="Scroll left">
            <ChevronLeft size={17}/>
          </button>
          <button className="ms-arrow" onClick={() => scroll('right')} disabled={!canRight} aria-label="Scroll right">
            <ChevronRight size={17}/>
          </button>
        </div>
      </div>

      {/* Scrollable track */}
      <div ref={trackRef} className="ms-track">
        {mediaList.map((media, idx) => (
          <Link
            to="/movie"
            state={{ video: media }}
            key={media._id || idx}
            className="ms-card"
            style={{ animationDelay:`${idx * 0.055}s` }}
          >
            {/* Poster */}
            <div className="ms-poster-wrap">
              <img
                src={media.poster || media.thumbnailUrl}
                alt={media.title || 'Media poster'}
                onError={e => { e.target.src = 'https://via.placeholder.com/200x300/111113/333?text=No+Image'; }}
              />
              {/* Play overlay */}
              <div className="ms-play-overlay">
                <div className="ms-play-circle">
                  <Play fill="#fff" size={18} style={{ marginLeft:2 }}/>
                </div>
              </div>

              {/* Top-left index badge */}
              <div style={{
                position:'absolute', top:8, left:8,
                fontFamily:"'Playfair Display',serif",
                fontSize:11, fontWeight:900,
                color:'rgba(255,255,255,.5)',
                background:'rgba(0,0,0,.55)',
                backdropFilter:'blur(4px)',
                border:'1px solid rgba(255,255,255,.08)',
                borderRadius:5,
                padding:'2px 7px',
                letterSpacing:'.5px',
              }}>
                #{idx + 1}
              </div>
            </div>

            {/* Title */}
            {media.title && (
              <p style={{
                fontFamily:"'Outfit',sans-serif",
                fontSize:13, fontWeight:600,
                color:'rgba(255,255,255,.85)',
                margin:'0 0 8px 2px',
                whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
              }}>
                {media.title}
              </p>
            )}

            {/* Meta bar */}
            <div className="ms-meta">
              <div className="ms-meta-pill">
                <Eye size={11}/> <span>{media.views || '1K'}</span>
              </div>

              {showRatings ? (
                <Stars count={media.rating || 4} />
              ) : (
                <div className="ms-meta-pill">
                  <Play size={11}/> <span>{media.duration || '1h 30m'}</span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default MediaSlider;