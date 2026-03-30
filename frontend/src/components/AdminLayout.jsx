import React, { useContext } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Clapperboard, LogOut, Play, BarChart2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

/* ── Inject styles ── */
const injectStyles = () => {
  if (document.getElementById('admin-layout-styles')) return;
  const s = document.createElement('style');
  s.id = 'admin-layout-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600&display=swap');

    @keyframes al-fadeIn {
      from { opacity: 0; transform: translateX(-14px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes al-glow {
      0%,100% { opacity:.35; transform:scale(1); }
      50%      { opacity:1;   transform:scale(1.2); }
    }
    @keyframes al-scanline {
      0%   { transform: translateY(-100%); }
      100% { transform: translateY(400%); }
    }

    .al-root {
      font-family: 'Outfit', sans-serif;
      display: flex;
      height: 100vh;
      background: #0a0a0b;
      color: #fff;
      overflow: hidden;
    }

    /* ── Sidebar ── */
    .al-sidebar {
      width: 240px;
      flex-shrink: 0;
      background: #0d0d0f;
      border-right: 1px solid #1c1c20;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }

    /* subtle scanline sweep */
    .al-sidebar::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        transparent 0%,
        rgba(229,9,20,.03) 50%,
        transparent 100%
      );
      height: 40%;
      animation: al-scanline 8s linear infinite;
      pointer-events: none;
      z-index: 0;
    }

    .al-sidebar-inner { position: relative; z-index: 1; }

    /* brand */
    .al-brand {
      padding: 28px 22px 22px;
      border-bottom: 1px solid #1c1c20;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .al-brand-icon {
      width: 34px; height: 34px;
      border-radius: 9px;
      background: #E50914;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 0 18px rgba(229,9,20,.4);
      flex-shrink: 0;
    }
    .al-brand-name {
      font-family: 'Playfair Display', serif;
      font-size: 17px;
      font-weight: 900;
      letter-spacing: -.3px;
      color: #fff;
    }
    .al-brand-tag {
      font-size: 8px;
      font-weight: 600;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: #E50914;
      margin-left: auto;
      padding: 3px 7px;
      border: 1px solid rgba(229,9,20,.25);
      border-radius: 4px;
      background: rgba(229,9,20,.07);
    }

    /* nav */
    .al-nav {
      padding: 20px 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .al-nav-label {
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 2.8px;
      text-transform: uppercase;
      color: rgba(255,255,255,.18);
      padding: 0 8px;
      margin: 10px 0 8px;
    }

    .al-nav-link {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 500;
      color: rgba(255,255,255,.35);
      text-decoration: none;
      transition: background .2s, color .2s, padding-left .2s;
      position: relative;
      border: 1px solid transparent;
      animation: al-fadeIn .5s cubic-bezier(.16,1,.3,1) both;
    }
    .al-nav-link:hover {
      background: rgba(255,255,255,.04);
      color: rgba(255,255,255,.75);
    }
    .al-nav-link.active {
      background: rgba(229,9,20,.1);
      border-color: rgba(229,9,20,.2);
      color: #fff;
      padding-left: 16px;
    }
    .al-nav-link.active .al-nav-icon { color: #E50914; }
    .al-nav-link.active::before {
      content: '';
      position: absolute;
      left: 0; top: 20%; bottom: 20%;
      width: 3px;
      background: #E50914;
      border-radius: 0 3px 3px 0;
      box-shadow: 0 0 8px rgba(229,9,20,.6);
    }

    .al-nav-icon { flex-shrink: 0; transition: color .2s; }

    /* user footer */
    .al-footer {
      padding: 16px 14px;
      border-top: 1px solid #1c1c20;
      position: relative;
      z-index: 1;
    }
    .al-user-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 10px 14px;
    }
    .al-avatar {
      width: 36px; height: 36px;
      border-radius: 9px;
      background: rgba(229,9,20,.12);
      border: 1px solid rgba(229,9,20,.25);
      display: flex; align-items: center; justify-content: center;
      font-family: 'Playfair Display', serif;
      font-size: 16px; font-weight: 900;
      color: #E50914;
      flex-shrink: 0;
    }
    .al-user-name {
      font-size: 13px; font-weight: 600;
      color: rgba(255,255,255,.85);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      max-width: 110px;
    }
    .al-user-role {
      font-size: 10px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: rgba(255,255,255,.25);
      margin-top: 2px;
    }
    .al-glow-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #6DBF8E;
      margin-left: auto; flex-shrink: 0;
      animation: al-glow 2.4s ease-in-out infinite;
    }

    .al-logout-btn {
      width: 100%;
      display: flex; align-items: center; justify-content: center; gap: 7px;
      padding: 9px 0;
      background: transparent;
      border: 1px solid #1c1c20;
      border-radius: 10px;
      color: rgba(255,255,255,.3);
      font-family: 'Outfit', sans-serif;
      font-size: 12px; font-weight: 600;
      letter-spacing: .5px;
      cursor: pointer;
      transition: background .2s, border-color .2s, color .2s;
    }
    .al-logout-btn:hover {
      background: rgba(229,9,20,.07);
      border-color: rgba(229,9,20,.2);
      color: #E50914;
    }

    /* ── Main ── */
    .al-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #0a0a0b;
    }

    /* top bar */
    .al-topbar {
      height: 58px;
      border-bottom: 1px solid #1c1c20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      flex-shrink: 0;
      background: rgba(13,13,15,.8);
      backdrop-filter: blur(12px);
      position: relative;
    }
    .al-topbar::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0; right: 0; height: 1px;
      background: linear-gradient(90deg, #E50914 0%, rgba(229,9,20,.08) 30%, transparent 70%);
    }
    .al-topbar-brand {
      display: flex; align-items: center; gap: 8px;
    }

    /* scroll area */
    .al-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 36px 36px;
      scrollbar-width: thin;
      scrollbar-color: #1c1c20 transparent;
    }
    .al-scroll::-webkit-scrollbar { width: 5px; }
    .al-scroll::-webkit-scrollbar-track { background: transparent; }
    .al-scroll::-webkit-scrollbar-thumb { background: #1c1c20; border-radius: 10px; }

    /* mobile only */
    @media (max-width: 768px) {
      .al-sidebar { display: none; }
      .al-topbar  { display: flex; }
    }
    @media (min-width: 769px) {
      .al-topbar-mobile { display: none; }
    }
  `;
  document.head.appendChild(s);
};
injectStyles();

const ACCENT_RED = '#E50914';

const menuItems = [
  { path: '/admin',          name: 'Dashboard',      icon: LayoutDashboard, exact: true },
  { path: '/admin/users',    name: 'Manage Users',   icon: Users },
  { path: '/admin/content',  name: 'Manage Content', icon: Clapperboard },
  { path: '/admin/analytics',name: 'Analytics',      icon: BarChart2 },
];

const AdminLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="al-root">

      {/* ── Sidebar ── */}
      <aside className="al-sidebar">
        <div className="al-sidebar-inner">

          {/* Brand */}
          <div className="al-brand">
            <div className="al-brand-icon">
              <Play fill="#fff" size={16}/>
            </div>
            <span className="al-brand-name">StreamVibe</span>
            <span className="al-brand-tag">Admin</span>
          </div>

          {/* Nav */}
          <nav className="al-nav">
            <span className="al-nav-label">Navigation</span>
            {menuItems.map((item, i) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                style={{ animationDelay:`${0.07 + i * 0.07}s` }}
                className={({ isActive }) => `al-nav-link${isActive ? ' active' : ''}`}
              >
                <item.icon size={16} className="al-nav-icon"/>
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer */}
        <div className="al-footer">
          <div className="al-user-row">
            <div className="al-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div>
              <div className="al-user-name">{user?.name}</div>
              <div className="al-user-role">Super Admin</div>
            </div>
            <div className="al-glow-dot"/>
          </div>
          <button className="al-logout-btn" onClick={handleLogout}>
            <LogOut size={14}/> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="al-main">

        {/* Top bar — visible on mobile, also persistent on desktop for polish */}
        <header className="al-topbar">
          {/* left: brand (mobile) */}
          <div className="al-topbar-brand">
            <div style={{
              width:28, height:28, borderRadius:7,
              background: ACCENT_RED,
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:`0 0 14px rgba(229,9,20,.4)`,
            }}>
              <Play fill="#fff" size={13}/>
            </div>
            <span style={{
              fontFamily:"'Playfair Display',serif",
              fontSize:15, fontWeight:900,
              color:'rgba(255,255,255,.7)',
              letterSpacing:'-.2px',
            }}>StreamVibe</span>
          </div>

          {/* right: logout (mobile) */}
          <button
            onClick={handleLogout}
            style={{
              display:'flex', alignItems:'center', gap:6,
              background:'transparent', border:'none', cursor:'pointer',
              color:'rgba(255,255,255,.3)', fontSize:12,
              fontFamily:"'Outfit',sans-serif", fontWeight:600,
            }}
          >
            <LogOut size={15}/> <span style={{ display:'none' }}>Sign Out</span>
          </button>
        </header>

        {/* Scroll area */}
        <div className="al-scroll">
          <Outlet/>
        </div>
      </main>

    </div>
  );
};

export default AdminLayout;