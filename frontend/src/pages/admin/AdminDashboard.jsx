import React, { useEffect, useState, useContext } from 'react';
import { Users, Clapperboard, Ban, ArrowUpRight, Activity } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

/* ── Inject styles ── */
const injectStyles = () => {
  if (document.getElementById('dash-styles')) return;
  const s = document.createElement('style');
  s.id = 'dash-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600&display=swap');

    @keyframes dash-up {
      from { opacity:0; transform:translateY(28px); }
      to   { opacity:1; transform:translateY(0); }
    }
    @keyframes dash-spin {
      to { transform:rotate(360deg); }
    }
    @keyframes dash-pulse {
      0%,100% { opacity:.45; transform:scale(1); }
      50%      { opacity:1;   transform:scale(1.2); }
    }
    @keyframes dash-scanline {
      from { transform:translateY(-100%); }
      to   { transform:translateY(400px); }
    }
    @keyframes dash-shimmer {
      from { background-position: -300% center; }
      to   { background-position:  300% center; }
    }
    @keyframes dash-bar {
      from { width:0; }
      to   { width:100%; }
    }

    .dash-root { font-family:'Outfit',sans-serif; }

    .dash-u1 { animation: dash-up .55s cubic-bezier(.16,1,.3,1) .04s both; }
    .dash-u2 { animation: dash-up .55s cubic-bezier(.16,1,.3,1) .10s both; }
    .dash-u3 { animation: dash-up .55s cubic-bezier(.16,1,.3,1) .17s both; }
    .dash-u4 { animation: dash-up .55s cubic-bezier(.16,1,.3,1) .24s both; }
    .dash-u5 { animation: dash-up .55s cubic-bezier(.16,1,.3,1) .32s both; }

    .dash-card {
      position: relative;
      background: #111113;
      border: 1px solid #1f1f23;
      border-radius: 20px;
      overflow: hidden;
      transition: border-color .3s, transform .3s, box-shadow .3s;
      cursor: default;
    }
    .dash-card:hover {
      border-color: #2e2e36;
      transform: translateY(-4px);
      box-shadow: 0 20px 60px rgba(0,0,0,.5);
    }

    .dash-metric-val {
      font-family: 'Playfair Display', serif;
      font-weight: 900;
      font-size: 54px;
      line-height: 1;
      letter-spacing: -2px;
      color: #fff;
    }

    .dash-live-dot {
      width: 7px; height: 7px; border-radius: 50%;
      animation: dash-pulse 2s ease-in-out infinite;
    }

    .dash-scanline {
      position: absolute; left:0; right:0; height:1px;
      background: linear-gradient(90deg, transparent, rgba(229,9,20,.12), transparent);
      animation: dash-scanline 7s linear infinite;
      pointer-events: none;
    }

    .dash-activity-row {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 13px 0;
      border-bottom: 1px solid #1a1a1e;
      transition: background .2s;
    }
    .dash-activity-row:last-child { border-bottom: none; }
    .dash-activity-row:hover { background: rgba(255,255,255,.02); border-radius:8px; padding-left:6px; }

    .dash-tag {
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      border-radius: 100px;
      padding: 3px 10px;
    }
  `;
  document.head.appendChild(s);
};
injectStyles();

/* ── Constants ── */
const RED    = '#E50914';
const BLUE   = '#4C9AC9';
const GOLD   = '#C9A84C';
const SAGE   = '#6DBF8E';
const LILAC  = '#A67CDB';

/* ── Mock recent activity ── */
const ACTIVITY = [
  { label:'New user registered',      time:'2 min ago',  type:'user',    color: SAGE  },
  { label:'Movie "Neon City" added',  time:'14 min ago', type:'content', color: BLUE  },
  { label:'User blocked: john_doe',   time:'31 min ago', type:'block',   color: GOLD  },
  { label:'New user registered',      time:'1 hr ago',   type:'user',    color: SAGE  },
  { label:'"Shadow Protocol" uploaded', time:'2 hr ago', type:'content', color: BLUE  },
];

/* ── Loading ── */
const LoadingScreen = () => (
  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:16 }}>
    <div style={{
      width:36, height:36, borderRadius:'50%',
      border:`2px solid rgba(229,9,20,.15)`,
      borderTopColor: RED,
      animation: 'dash-spin .75s linear infinite',
    }}/>
    <span style={{
      fontFamily:"'Outfit',sans-serif", fontSize:11,
      letterSpacing:'3px', color:'rgba(255,255,255,.25)',
      textTransform:'uppercase',
    }}>Loading Dashboard</span>
  </div>
);

/* ── Metric Card ── */
const MetricCard = ({ title, value, icon: Icon, color, sub, animClass }) => (
  <div className={`dash-card ${animClass}`} style={{ padding:'28px 26px' }}>

    {/* Corner ambient glow */}
    <div style={{
      position:'absolute', top:-40, right:-40,
      width:140, height:140, borderRadius:'50%',
      background:color, opacity:.055,
      filter:'blur(35px)', pointerEvents:'none',
    }}/>

    {/* Top row */}
    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:22 }}>
      <div style={{
        width:44, height:44, borderRadius:13,
        background:`${color}14`, border:`1px solid ${color}28`,
        display:'flex', alignItems:'center', justifyContent:'center',
        flexShrink:0,
      }}>
        <Icon size={19} color={color} strokeWidth={1.7}/>
      </div>
      <div className="dash-live-dot" style={{ background:color, marginTop:4 }}/>
    </div>

    {/* Value */}
    <div className="dash-metric-val" style={{ marginBottom:10 }}>{value ?? 0}</div>

    {/* Labels */}
    <div style={{ fontSize:11, color:'rgba(255,255,255,.3)', marginBottom:4, fontWeight:300 }}>{sub}</div>
    <div style={{
      fontSize:10, fontWeight:600, letterSpacing:'2.5px',
      textTransform:'uppercase', color:color, opacity:.75,
    }}>{title}</div>

    {/* Bottom gradient bar */}
    <div style={{
      position:'absolute', bottom:0, left:0, right:0, height:2,
      background:`linear-gradient(90deg, ${color}99, transparent)`,
    }}/>
  </div>
);

/* ── Section Label ── */
const SectionLabel = ({ text }) => (
  <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
    <div style={{ width:3, height:20, background:`linear-gradient(180deg,${RED},transparent)`, borderRadius:2 }}/>
    <span style={{
      fontFamily:"'Outfit',sans-serif", fontSize:11,
      fontWeight:600, letterSpacing:'3px',
      textTransform:'uppercase', color:'rgba(255,255,255,.38)',
    }}>{text}</span>
    <div style={{ flex:1, height:1, background:'linear-gradient(90deg,#252528,transparent)' }}/>
  </div>
);

/* ── AdminDashboard ── */
const AdminDashboard = () => {
  const { user } = useContext(AuthContext);

  const [stats, setStats] = useState({ totalUsers:0, totalMovies:0, blockedUsers:0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      if (!user?.token) { setLoading(false); return; }
      try {
        const opts = { headers: { Authorization: `Bearer ${user.token}` } };
        const [usersRes, videosRes] = await Promise.all([
          fetch('http://localhost:5000/api/users',  opts),
          fetch('http://localhost:5000/api/videos', opts),
        ]);
        const usersData  = usersRes.ok  ? await usersRes.json()  : { users:[]  };
        const videosData = videosRes.ok ? await videosRes.json() : { videos:[] };

        console.log('Raw Users Response:',  usersData);
        console.log('Raw Videos Response:', videosData);

        const usersArray  = usersData.users  || [...(Array.isArray(usersData)  ? usersData  : [])];
        const videosArray = videosData.videos || [...(Array.isArray(videosData) ? videosData : [])];
        const blockedCount = usersArray.filter(u => u.status === 'blocked').length;

        setStats({ totalUsers:usersArray.length, totalMovies:videosArray.length, blockedUsers:blockedCount });

        console.log('Users:',  usersArray);
        console.log('Videos:', videosArray);
      } catch (error) {
        console.error('Failed to load dashboard metrics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, [user]);

  if (loading) return <LoadingScreen />;

  return (
    <div className="dash-root" style={{ display:'flex', flexDirection:'column', gap:36, color:'#fff' }}>

      {/* ── Header ── */}
      <div className="dash-u1">
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
          <div style={{ width:24, height:2, background:RED, borderRadius:2 }}/>
          <span style={{ fontSize:11, letterSpacing:'3px', textTransform:'uppercase', color:RED, fontWeight:600 }}>
            Platform Overview
          </span>
        </div>
        <h1 style={{
          fontFamily:"'Playfair Display',serif",
          fontSize:'clamp(32px,5vw,52px)',
          fontWeight:900, margin:0, lineHeight:1,
          color:'#fff', letterSpacing:'-1px',
        }}>Admin Dashboard</h1>
        <p style={{
          fontFamily:"'Outfit',sans-serif",
          fontSize:14, fontWeight:300,
          color:'rgba(255,255,255,.3)',
          margin:'8px 0 0', letterSpacing:'.5px',
        }}>
          Welcome back — here are your real-time platform metrics.
        </p>
      </div>

      {/* ── Metric Cards ── */}
      <div className="dash-u2" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16 }}>
        <MetricCard
          animClass="dash-u2"
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          color={SAGE}
          sub="Registered accounts"
        />
        <MetricCard
          animClass="dash-u3"
          title="Total Movies"
          value={stats.totalMovies}
          icon={Clapperboard}
          color={RED}
          sub="Uploaded titles"
        />
        <MetricCard
          animClass="dash-u4"
          title="Blocked Users"
          value={stats.blockedUsers}
          icon={Ban}
          color={GOLD}
          sub="Restricted accounts"
        />
      </div>

      {/* ── Bottom two-col layout ── */}
      <div className="dash-u5" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:20 }}>

        {/* Recent Activity */}
        <div className="dash-card" style={{ padding:'26px 24px' }}>
          <div className="dash-scanline"/>
          <SectionLabel text="Recent Activity"/>
          <div>
            {ACTIVITY.map((item, i) => (
              <div key={i} className="dash-activity-row">
                {/* Icon dot */}
                <div style={{
                  width:34, height:34, borderRadius:10, flexShrink:0,
                  background:`${item.color}12`, border:`1px solid ${item.color}25`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:item.color, opacity:.8 }}/>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:400, color:'rgba(255,255,255,.75)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                    {item.label}
                  </p>
                  <p style={{ margin:'3px 0 0', fontSize:11, color:'rgba(255,255,255,.28)' }}>{item.time}</p>
                </div>
                <span className="dash-tag" style={{ background:`${item.color}12`, color:item.color, border:`1px solid ${item.color}22`, flexShrink:0 }}>
                  {item.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats panel */}
        <div className="dash-card" style={{ padding:'26px 24px' }}>
          <div className="dash-scanline"/>
          <SectionLabel text="Platform Health"/>

          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {[
              { label:'Active Users',       value: Math.max(0, stats.totalUsers - stats.blockedUsers), total: stats.totalUsers || 1, color: SAGE   },
              { label:'Content Uploaded',   value: stats.totalMovies,  total: Math.max(stats.totalMovies, 50),  color: BLUE   },
              { label:'Blocked Accounts',   value: stats.blockedUsers, total: Math.max(stats.totalUsers, 1),   color: GOLD   },
            ].map((item, i) => {
              const pct = Math.min(100, Math.round((item.value / item.total) * 100));
              return (
                <div key={i}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <span style={{ fontSize:13, color:'rgba(255,255,255,.6)', fontWeight:400 }}>{item.label}</span>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{
                        fontFamily:"'Playfair Display',serif",
                        fontSize:20, fontWeight:700, color:'#fff',
                      }}>{item.value}</span>
                      <span style={{
                        fontSize:10, fontWeight:600, letterSpacing:'1px',
                        color:item.color, opacity:.7,
                      }}>{pct}%</span>
                    </div>
                  </div>
                  {/* Track */}
                  <div style={{ height:4, borderRadius:10, background:'#1c1c20', overflow:'hidden' }}>
                    <div style={{
                      height:'100%', borderRadius:10,
                      width:`${pct}%`,
                      background:`linear-gradient(90deg,${item.color},${item.color}66)`,
                      animation:'dash-bar .9s cubic-bezier(.16,1,.3,1) both',
                      animationDelay:`${i*0.12 + 0.4}s`,
                    }}/>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Divider */}
          <div style={{ height:1, background:'#1c1c20', margin:'24px 0' }}/>

          {/* Quick links */}
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            <p style={{ fontSize:10, letterSpacing:'2.5px', textTransform:'uppercase', color:'rgba(255,255,255,.25)', fontWeight:600, margin:0 }}>Quick Actions</p>
            {[
              { label:'Manage Users',   color: SAGE,  path:'/admin/users'    },
              { label:'Manage Content', color: BLUE,  path:'/admin/content'  },
              { label:'View Analytics', color: LILAC, path:'/admin/analytics'},
            ].map((link, i) => (
              <a
                key={i}
                href={link.path}
                style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'10px 14px', borderRadius:10,
                  background:'rgba(255,255,255,.03)', border:'1px solid #1e1e22',
                  textDecoration:'none', transition:'background .2s, border-color .2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,.06)'; e.currentTarget.style.borderColor='#2e2e36'; }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,.03)'; e.currentTarget.style.borderColor='#1e1e22'; }}
              >
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:link.color }}/>
                  <span style={{ fontSize:13, color:'rgba(255,255,255,.65)', fontWeight:400 }}>{link.label}</span>
                </div>
                <ArrowUpRight size={14} color="rgba(255,255,255,.2)"/>
              </a>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;