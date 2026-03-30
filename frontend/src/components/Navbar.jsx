import React, { useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Bell, LogOut, CheckCircle, X, Film, Tv, Loader2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import logo from '../assets/Logo.png';

const BASE_URL = 'http://localhost:5000/api/videos';
const DEMO_LINK = 'https://www.w3schools.com/html/mov_bbb.mp4';

// ── Search Overlay ────────────────────────────────────────────────────────────
const SearchOverlay = ({ onClose }) => {
  const [query, setQuery]       = useState('');
  const [results, setResults]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef                = useRef(null);
  const navigate                = useNavigate();

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) { setResults([]); setSearched(false); return; }

    const timer = setTimeout(async () => {
      setLoading(true);
      setSearched(false);
      try {
        const res = await fetch(`${BASE_URL}?search=${encodeURIComponent(query.trim())}`);
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        setResults(
          data.map(item => ({
            ...item,
            videoUrl:  item.videoUrl      || DEMO_LINK,
            poster:    item.thumbnailUrl  || item.poster,
          }))
        );
      } catch (err) {
        console.error(err);
        setResults([]);
      } finally {
        setLoading(false);
        setSearched(true);
      }
    }, 420);

    return () => clearTimeout(timer);
  }, [query]);

  const handleResultClick = (item) => {
    onClose();
    // Navigate to movie/show detail page; adjust route to your router setup
    navigate(`/${item.type === 'show' ? 'shows' : 'movies'}/${item._id || item.id}`);
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex flex-col items-center pt-24 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Search box */}
      <div
        className="w-full max-w-2xl bg-[#141414] border border-[#2a2a2a] rounded-2xl shadow-2xl overflow-hidden"
        style={{ animation: 'searchSlideIn 0.22s cubic-bezier(0.22,1,0.36,1)' }}
      >
        {/* Input row */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#222]">
          {loading
            ? <Loader2 size={20} className="text-brand-red animate-spin shrink-0" />
            : <Search size={20} className="text-text-muted shrink-0" />
          }
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, shows…"
            className="flex-1 bg-transparent text-white placeholder-text-muted text-base outline-none"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setResults([]); setSearched(false); }}
              className="text-text-muted hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-text-muted hover:text-white transition-colors ml-1"
          >
            <kbd className="text-xs border border-[#333] rounded px-1.5 py-0.5 font-mono">Esc</kbd>
          </button>
        </div>

        {/* Results */}
        {query.trim() && (
          <div className="max-h-[60vh] overflow-y-auto">
            {loading && (
              <div className="py-10 flex justify-center">
                <Loader2 size={28} className="text-brand-red animate-spin" />
              </div>
            )}

            {!loading && searched && results.length === 0 && (
              <div className="py-12 text-center text-text-muted text-sm italic">
                No results found for &ldquo;<span className="text-white not-italic">{query}</span>&rdquo;
              </div>
            )}

            {!loading && results.length > 0 && (
              <ul>
                {results.map((item, idx) => (
                  <li key={item._id || item.id || idx}>
                    <button
                      onClick={() => handleResultClick(item)}
                      className="w-full flex items-center gap-4 px-5 py-3 hover:bg-[#1e1e1e] transition-colors text-left group"
                    >
                      {/* Poster thumbnail */}
                      <div className="w-12 h-16 rounded-lg overflow-hidden bg-[#222] shrink-0 border border-[#2a2a2a]">
                        {item.poster ? (
                          <img
                            src={item.poster}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Film size={18} className="text-[#444]" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-sm truncate group-hover:text-brand-red transition-colors">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {item.type === 'show'
                            ? <Tv  size={12} className="text-text-muted" />
                            : <Film size={12} className="text-text-muted" />
                          }
                          <span className="text-text-muted text-xs capitalize">{item.type || 'movie'}</span>
                          {item.genre && (
                            <>
                              <span className="text-[#444] text-xs">·</span>
                              <span className="text-text-muted text-xs">{item.genre}</span>
                            </>
                          )}
                          {item.year && (
                            <>
                              <span className="text-[#444] text-xs">·</span>
                              <span className="text-text-muted text-xs">{item.year}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Rating badge */}
                      {item.rating && (
                        <span className="text-xs font-bold text-brand-red border border-brand-red/30 bg-brand-red/10 px-2 py-0.5 rounded-full shrink-0">
                          ★ {item.rating}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Hint when empty */}
        {!query.trim() && (
          <div className="px-5 py-6 text-text-muted text-sm flex items-center gap-2">
            <Search size={14} />
            Start typing to search across all movies &amp; shows…
          </div>
        )}
      </div>

      {/* Slide-in keyframe injected inline */}
      <style>{`
        @keyframes searchSlideIn {
          from { opacity: 0; transform: translateY(-18px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)     scale(1);    }
        }
      `}</style>
    </div>
  );
};

// ── Navbar ────────────────────────────────────────────────────────────────────
const Navbar = () => {
  const { user, logout, notifications, markNotificationsRead } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchOpen, setSearchOpen]               = useState(false);

  const unreadCount = notifications ? notifications.filter(n => !n.read).length : 0;

  const handleLogout = () => { logout(); navigate('/'); };

  const navLinkClass = ({ isActive }) =>
    `px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-[#1A1A1A] text-white' : 'text-text-muted hover:text-white hover:bg-bg-card-hover'
    }`;

  return (
    <>
      <nav className="fixed w-full z-50 top-0 bg-transparent py-4 px-8 transition-all duration-300 flex justify-between items-center backdrop-blur-sm bg-bg-main/50">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="StreamVibe Logo" className="h-10 w-auto ml-6  object-contain" />
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center bg-[#0F0F0F] rounded-xl border border-border-card p-1"
  style={{ fontFamily: "'Manrope', sans-serif" }}>
          <NavLink to="/"            className={navLinkClass} end>Home</NavLink>
          <NavLink to="/movies"      className={navLinkClass}>Movies &amp; Shows</NavLink>
          <NavLink to="/footer"     className={navLinkClass}>Support</NavLink>
          <NavLink to="/plans" className={navLinkClass}>Subscriptions</NavLink>
        </div>

        {/* Right Icons */}
        <div className="flex items-center gap-6 relative">

          {/* 🔍 Search button — now opens overlay */}
          <button
            onClick={() => setSearchOpen(true)}
            className="text-text-muted hover:text-white transition-colors"
            title="Search"
          >
            <Search size={24} />
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (unreadCount > 0) markNotificationsRead();
              }}
              className="text-text-muted hover:text-white transition-colors  mr-10 relative flex items-center"
            >
              <Bell size={24} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-brand-red text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#0F0F0F]">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute top-10 right-0 w-80 bg-bg-card border border-[#333] rounded-xl shadow-2xl overflow-hidden animate-in slide-in-from-top-2 duration-200 z-[100]">
                <div className="p-4 border-b border-[#333] bg-[#1A1A1A]">
                  <h4 className="font-bold text-white text-sm">Notifications</h4>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications?.length === 0 ? (
                    <div className="p-6 text-center text-text-muted text-sm italic">
                      No new notifications
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div key={notif.id} className="p-4 border-b border-[#222] hover:bg-[#141414] transition-colors flex gap-3 text-sm text-text-muted items-start">
                        <CheckCircle size={16} className="text-green-500 shrink-0 mt-0.5" />
                        <span className="leading-snug text-white">{notif.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Admin Portal */}
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden md:flex items-center gap-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-purple-500 hover:text-white transition-colors"
            >
              Admin Portal
            </Link>
          )}

          {user && (
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="text-brand-red bg-red-500/10 p-2 rounded-full hover:bg-red-500 hover:text-white transition-all border border-brand-red/20"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>
      </nav>

      {/* Search overlay — rendered as a portal above everything */}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
};

export default Navbar;