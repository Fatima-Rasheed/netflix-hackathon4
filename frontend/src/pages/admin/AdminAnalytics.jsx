import React, { useEffect, useState, useContext } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, Eye, UserCheck, Film } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

/* ── Inject styles ── */
const injectStyles = () => {
  if (document.getElementById('analytics-styles')) return;
  const s = document.createElement('style');
  s.id = 'analytics-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600&display=swap');

    @keyframes an-fadeUp {
      from { opacity:0; transform:translateY(32px); }
      to   { opacity:1; transform:translateY(0); }
    }
    @keyframes an-glow {
      0%,100% { opacity:.4; transform:scale(1); }
      50%      { opacity:1; transform:scale(1.15); }
    }
    @keyframes an-lineGrow {
      from { width: 0; }
      to   { width: 100%; }
    }
    @keyframes an-spin {
      to { transform: rotate(360deg); }
    }

    .an-root { font-family:'Outfit',sans-serif; }

    .an-fadeUp-1 { animation: an-fadeUp .6s cubic-bezier(.16,1,.3,1) .05s both; }
    .an-fadeUp-2 { animation: an-fadeUp .6s cubic-bezier(.16,1,.3,1) .12s both; }
    .an-fadeUp-3 { animation: an-fadeUp .6s cubic-bezier(.16,1,.3,1) .20s both; }
    .an-fadeUp-4 { animation: an-fadeUp .6s cubic-bezier(.16,1,.3,1) .28s both; }
    .an-fadeUp-5 { animation: an-fadeUp .6s cubic-bezier(.16,1,.3,1) .36s both; }

    .an-stat-card {
      position: relative;
      background: #111113;
      border: 1px solid #222226;
      border-radius: 18px;
      padding: 28px 26px 22px;
      overflow: hidden;
      cursor: default;
      transition: border-color .3s, transform .3s;
    }
    .an-stat-card:hover {
      border-color: #3a3a42;
      transform: translateY(-3px);
    }

    .an-chart-card {
      background: #111113;
      border: 1px solid #222226;
      border-radius: 18px;
      padding: 28px;
      transition: border-color .3s;
    }
    .an-chart-card:hover { border-color: #2e2e36; }

    .an-tab-pill {
      padding: 8px 22px;
      border-radius: 100px;
      border: none;
      cursor: pointer;
      font-family: 'Outfit', sans-serif;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: .3px;
      transition: all .25s;
    }
    .an-tab-pill.active {
      background: #E50914;
      color: #fff;
      box-shadow: 0 4px 20px rgba(229,9,20,.35);
    }
    .an-tab-pill.inactive {
      background: transparent;
      color: rgba(255,255,255,.35);
    }
    .an-tab-pill.inactive:hover {
      background: rgba(255,255,255,.06);
      color: rgba(255,255,255,.7);
    }

    .an-glow-dot {
      width: 7px; height: 7px;
      border-radius: 50%;
      animation: an-glow 2.2s ease-in-out infinite;
    }

    .an-rank-row {
      padding: 12px 0;
      border-bottom: 1px solid #1c1c20;
      transition: background .2s;
    }
    .an-rank-row:last-child { border-bottom: none; }
    .an-rank-row:hover { background: rgba(255,255,255,.02); border-radius: 8px; padding-left: 6px; }

    .an-bar-track {
      height: 3px;
      background: #1e1e22;
      border-radius: 10px;
      margin-top: 8px;
      overflow: hidden;
    }
    .an-bar-fill {
      height: 100%;
      border-radius: 10px;
      animation: an-lineGrow .9s cubic-bezier(.16,1,.3,1) .5s both;
    }
  `;
  document.head.appendChild(s);
};
injectStyles();

/* ── Colors ── */
const ACCENT_RED   = '#E50914';
const ACCENT_GOLD  = '#C9A84C';
const ACCENT_BLUE  = '#4C9AC9';
const ACCENT_SAGE  = '#6DBF8E';
const ACCENT_LILAC = '#A67CDB';
const GENRE_COLORS = [ACCENT_RED, ACCENT_GOLD, ACCENT_BLUE, ACCENT_SAGE, ACCENT_LILAC];

/* ── Mock data ── */
const generateMonthlyUsers = () =>
  ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i) => ({
    month: m,
    users:  Math.floor(80  + Math.random()*120 + i*18),
    active: Math.floor(50  + Math.random()*80  + i*12),
  }));

const generateWatchData = () =>
  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => ({
    day: d,
    hours: +(2 + Math.random()*6).toFixed(1),
  }));

const GENRE_DATA = [
  { name:'Action',   value:32 },
  { name:'Drama',    value:24 },
  { name:'Comedy',   value:18 },
  { name:'Thriller', value:14 },
  { name:'Sci-Fi',   value:12 },
];

const TOP_CONTENT = [
  { title:'Shadow Protocol', views:14820, genre:'Thriller' },
  { title:'Neon City',       views:12340, genre:'Sci-Fi'   },
  { title:'The Last Signal', views:10980, genre:'Drama'    },
  { title:'Hyper Drive',     views:9450,  genre:'Action'   },
  { title:'Laugh Factory',   views:8120,  genre:'Comedy'   },
];

/* ── Custom Tooltip ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background:'#18181c', border:'1px solid #2e2e36',
      borderRadius:12, padding:'12px 18px',
      fontFamily:"'Outfit',sans-serif", fontSize:13,
      boxShadow:'0 8px 32px rgba(0,0,0,.6)',
    }}>
      <p style={{ color:'rgba(255,255,255,.4)', marginBottom:6, fontSize:11, letterSpacing:'1px', textTransform:'uppercase' }}>{label}</p>
      {payload.map((p,i) => (
        <div key={i} style={{ display:'flex', alignItems:'center', gap:8, margin:'4px 0' }}>
          <div style={{ width:6, height:6, borderRadius:'50%', background:p.color }}/>
          <span style={{ color:'rgba(255,255,255,.5)' }}>{p.name}:</span>
          <span style={{ color:'#fff', fontWeight:600 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Stat Card ── */
const StatCard = ({ title, value, sub, icon: Icon, color, delay }) => (
  <div className={`an-stat-card an-fadeUp-${delay}`}>
    <div style={{
      position:'absolute', top:-30, right:-30,
      width:120, height:120, borderRadius:'50%',
      background:color, opacity:.06,
      filter:'blur(30px)', pointerEvents:'none',
    }}/>

    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
      <div style={{
        width:42, height:42, borderRadius:12,
        background:`${color}14`, border:`1px solid ${color}28`,
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        <Icon size={18} color={color} strokeWidth={1.8}/>
      </div>
      <div className="an-glow-dot" style={{ background:color, marginTop:6 }}/>
    </div>

    <div style={{
      fontFamily:"'Playfair Display',serif",
      fontSize:42, fontWeight:700, color:'#fff',
      lineHeight:1, marginBottom:10, letterSpacing:'-1px',
    }}>{value ?? 0}</div>

    <div style={{ fontSize:12, color:'rgba(255,255,255,.35)', marginBottom:6 }}>{sub}</div>

    <div style={{
      fontSize:10, fontWeight:600, letterSpacing:'2.5px',
      textTransform:'uppercase', color:color, opacity:.8,
    }}>{title}</div>

    <div style={{
      position:'absolute', bottom:0, left:0, right:0, height:2,
      background:`linear-gradient(90deg, ${color}88, transparent)`,
      borderRadius:'0 0 18px 18px',
    }}/>
  </div>
);

/* ── Section Label ── */
const SectionLabel = ({ text }) => (
  <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:22 }}>
    <div style={{
      width:3, height:20,
      background:`linear-gradient(180deg,${ACCENT_RED},transparent)`,
      borderRadius:2,
    }}/>
    <span style={{
      fontFamily:"'Outfit',sans-serif", fontSize:11,
      fontWeight:600, letterSpacing:'3px',
      textTransform:'uppercase', color:'rgba(255,255,255,.4)',
    }}>{text}</span>
    <div style={{ flex:1, height:1, background:'linear-gradient(90deg,#252528,transparent)' }}/>
  </div>
);

/* ── AdminAnalytics ── */
const AdminAnalytics = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('users');
  const [monthlyUsers]            = useState(generateMonthlyUsers);
  const [watchData]               = useState(generateWatchData);
  const [loading, setLoading]     = useState(true);
  const [stats, setStats]         = useState({ totalUsers:0, totalMovies:0, blockedUsers:0 });

  useEffect(() => {
    const load = async () => {
      if (!user?.token) { setLoading(false); return; }
      try {
        const opts = { headers:{ Authorization:`Bearer ${user.token}` } };
        const [uRes, vRes] = await Promise.all([
          fetch('http://localhost:5000/api/users',  opts),
          fetch('http://localhost:5000/api/videos', opts),
        ]);
        const uData = uRes.ok ? await uRes.json() : { users:[]  };
        const vData = vRes.ok ? await vRes.json() : { videos:[] };
        const users  = uData.users  || (Array.isArray(uData)  ? uData  : []);
        const videos = vData.videos || (Array.isArray(vData)  ? vData  : []);
        setStats({
          totalUsers:   users.length,
          totalMovies:  videos.length,
          blockedUsers: users.filter(u => u.status === 'blocked').length,
        });
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [user]);

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:16 }}>
      <div style={{
        width:36, height:36, borderRadius:'50%',
        border:`2px solid rgba(229,9,20,.15)`,
        borderTopColor: ACCENT_RED,
        animation:'an-spin .75s linear infinite',
      }}/>
      <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:11, letterSpacing:'3px', color:'rgba(255,255,255,.25)', textTransform:'uppercase' }}>
        Loading Analytics
      </span>
    </div>
  );

  return (
    <div className="an-root" style={{ display:'flex', flexDirection:'column', gap:36, color:'#fff' }}>

      {/* ── Header ── */}
      <div className="an-fadeUp-1" style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:20 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
            <div style={{ width:24, height:2, background:ACCENT_RED, borderRadius:2 }}/>
            <span style={{ fontSize:11, letterSpacing:'3px', textTransform:'uppercase', color:ACCENT_RED, fontWeight:600 }}>
              Platform Intelligence
            </span>
          </div>
          <h1 style={{
            fontFamily:"'Playfair Display',serif",
            fontSize:'clamp(32px,5vw,52px)',
            fontWeight:900, margin:0, lineHeight:1,
            color:'#fff', letterSpacing:'-1px',
          }}>
            Analytics
          </h1>
          <p style={{
            fontFamily:"'Outfit',sans-serif",
            fontSize:14, fontWeight:300,
            color:'rgba(255,255,255,.3)',
            margin:'6px 0 0', letterSpacing:'.5px',
          }}>Real-time platform overview & insights</p>
        </div>

        {/* Tab switcher */}
        <div style={{
          display:'flex', gap:4, padding:5,
          background:'#111113', border:'1px solid #222226',
          borderRadius:100,
        }}>
          {[{ id:'users', label:'User Stats' },{ id:'content', label:'Content' }].map(t => (
            <button
              key={t.id}
              className={`an-tab-pill ${activeTab===t.id?'active':'inactive'}`}
              onClick={() => setActiveTab(t.id)}
            >{t.label}</button>
          ))}
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))', gap:16 }}>
        <StatCard delay={2} title="Total Users"   value={stats.totalUsers}   sub="Registered accounts" icon={UserCheck}  color={ACCENT_SAGE}  />
        <StatCard delay={3} title="Total Movies"  value={stats.totalMovies}  sub="Uploaded titles"     icon={Film}       color={ACCENT_RED}   />
        <StatCard delay={4} title="Blocked Users" value={stats.blockedUsers} sub="Restricted accounts" icon={TrendingUp} color={ACCENT_GOLD}  />
        <StatCard delay={5} title="Avg Watch/Day" value="4.2h"               sub="Per active user"     icon={Eye}        color={ACCENT_LILAC} />
      </div>

      {/* ── Charts ── */}
      {activeTab === 'users' ? (
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

          <div className="an-chart-card an-fadeUp-3">
            <SectionLabel text="User Growth — 2024"/>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyUsers} margin={{ top:8, right:8, left:-18, bottom:0 }}>
                <defs>
                  <linearGradient id="gSage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={ACCENT_SAGE} stopOpacity={.3}/>
                    <stop offset="100%" stopColor={ACCENT_SAGE} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={ACCENT_RED}  stopOpacity={.2}/>
                    <stop offset="100%" stopColor={ACCENT_RED}  stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 6" stroke="#1e1e22" vertical={false}/>
                <XAxis dataKey="month" tick={{ fill:'rgba(255,255,255,.25)', fontSize:11, fontFamily:'Outfit' }} axisLine={false} tickLine={false}/>
                <YAxis               tick={{ fill:'rgba(255,255,255,.25)', fontSize:11, fontFamily:'Outfit' }} axisLine={false} tickLine={false}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontFamily:'Outfit', fontSize:12, color:'rgba(255,255,255,.4)', paddingTop:12 }}/>
                <Area type="monotone" dataKey="users"  name="Total Users"  stroke={ACCENT_SAGE} strokeWidth={2} fill="url(#gSage)" dot={false} activeDot={{ r:4, fill:ACCENT_SAGE, strokeWidth:0 }}/>
                <Area type="monotone" dataKey="active" name="Active Users" stroke={ACCENT_RED}  strokeWidth={2} fill="url(#gRed)"  dot={false} activeDot={{ r:4, fill:ACCENT_RED,  strokeWidth:0 }}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="an-chart-card an-fadeUp-4">
            <SectionLabel text="Avg Watch Hours — This Week"/>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={watchData} margin={{ top:8, right:8, left:-18, bottom:0 }}>
                <defs>
                  <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={ACCENT_LILAC} stopOpacity={.9}/>
                    <stop offset="100%" stopColor={ACCENT_BLUE}  stopOpacity={.5}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 6" stroke="#1e1e22" vertical={false}/>
                <XAxis dataKey="day" tick={{ fill:'rgba(255,255,255,.25)', fontSize:11, fontFamily:'Outfit' }} axisLine={false} tickLine={false}/>
                <YAxis              tick={{ fill:'rgba(255,255,255,.25)', fontSize:11, fontFamily:'Outfit' }} axisLine={false} tickLine={false}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Bar dataKey="hours" name="Avg Hours" fill="url(#gBar)" radius={[8,8,0,0]} maxBarSize={42}/>
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:20 }}>

          <div className="an-chart-card an-fadeUp-3">
            <SectionLabel text="Genre Distribution"/>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={GENRE_DATA} cx="50%" cy="50%"
                  innerRadius={72} outerRadius={108}
                  paddingAngle={5} dataKey="value" strokeWidth={0}
                >
                  {GENRE_DATA.map((_,i) => <Cell key={i} fill={GENRE_COLORS[i]}/>)}
                </Pie>
                <Tooltip content={<CustomTooltip/>}/>
                <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontFamily:'Outfit', fontSize:12, color:'rgba(255,255,255,.4)' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="an-chart-card an-fadeUp-4">
            <SectionLabel text="Top Performing Content"/>
            <div>
              {TOP_CONTENT.map((item,i) => {
                const pct   = Math.round((item.views / TOP_CONTENT[0].views) * 100);
                const color = GENRE_COLORS[i % GENRE_COLORS.length];
                return (
                  <div key={i} className="an-rank-row">
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                        <span style={{
                          fontFamily:"'Playfair Display',serif",
                          fontSize:22, fontWeight:900,
                          color:'rgba(255,255,255,.08)', minWidth:30, lineHeight:1,
                        }}>{i+1}</span>
                        <div>
                          <p style={{ margin:0, fontSize:14, fontWeight:500, color:'rgba(255,255,255,.85)' }}>{item.title}</p>
                          <p style={{ margin:'3px 0 0', fontSize:10, color:'rgba(255,255,255,.28)', letterSpacing:'1.5px', textTransform:'uppercase' }}>{item.genre}</p>
                        </div>
                      </div>
                      <span style={{
                        fontFamily:"'Outfit',sans-serif", fontSize:12, fontWeight:600,
                        color:color, background:`${color}12`,
                        border:`1px solid ${color}28`,
                        borderRadius:100, padding:'3px 12px',
                      }}>
                        {item.views.toLocaleString()}
                      </span>
                    </div>
                    <div className="an-bar-track">
                      <div className="an-bar-fill" style={{
                        width:`${pct}%`,
                        background:`linear-gradient(90deg,${color},${color}55)`,
                      }}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default AdminAnalytics;