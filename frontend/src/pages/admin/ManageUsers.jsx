import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ShieldAlert, ShieldCheck, Mail, Lock, Unlock, Users, Crown, UserCheck } from 'lucide-react';

/* ── Inject styles (mirrors AdminAnalytics pattern) ── */
const injectStyles = () => {
  if (document.getElementById('manage-users-styles')) return;
  const s = document.createElement('style');
  s.id = 'manage-users-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600&display=swap');

    @keyframes mu-fadeUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes mu-glow {
      0%,100% { opacity:.4; transform:scale(1); }
      50%      { opacity:1; transform:scale(1.15); }
    }
    @keyframes mu-spin {
      to { transform: rotate(360deg); }
    }
    @keyframes mu-pulseRed {
      0%,100% { box-shadow: 0 0 0 0 rgba(229,9,20,0); }
      50%     { box-shadow: 0 0 0 5px rgba(229,9,20,0.15); }
    }

    .mu-root { font-family: 'Outfit', sans-serif; }

    .mu-fadeUp-1 { animation: mu-fadeUp .6s cubic-bezier(.16,1,.3,1) .05s both; }
    .mu-fadeUp-2 { animation: mu-fadeUp .6s cubic-bezier(.16,1,.3,1) .12s both; }
    .mu-fadeUp-3 { animation: mu-fadeUp .6s cubic-bezier(.16,1,.3,1) .20s both; }
    .mu-fadeUp-4 { animation: mu-fadeUp .6s cubic-bezier(.16,1,.3,1) .28s both; }
    .mu-fadeUp-5 { animation: mu-fadeUp .6s cubic-bezier(.16,1,.3,1) .36s both; }

    .mu-stat-card {
      position: relative;
      background: #111113;
      border: 1px solid #222226;
      border-radius: 18px;
      padding: 28px 26px 22px;
      overflow: hidden;
      cursor: default;
      transition: border-color .3s, transform .3s;
    }
    .mu-stat-card:hover {
      border-color: #3a3a42;
      transform: translateY(-3px);
    }

    .mu-chart-card {
      background: #111113;
      border: 1px solid #222226;
      border-radius: 18px;
      padding: 28px;
      transition: border-color .3s;
    }
    .mu-chart-card:hover { border-color: #2e2e36; }

    .mu-glow-dot {
      width: 7px; height: 7px;
      border-radius: 50%;
      animation: mu-glow 2.2s ease-in-out infinite;
    }

    .mu-row {
      border-bottom: 1px solid #1c1c20;
      transition: background .2s;
    }
    .mu-row:last-child { border-bottom: none; }
    .mu-row:hover { background: rgba(255,255,255,.025); }

    .mu-btn-restrict {
      background: #E50914;
      color: #fff;
      border: none;
      border-radius: 100px;
      padding: 7px 18px;
      font-family: 'Outfit', sans-serif;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: .4px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background .18s, transform .14s, box-shadow .18s;
    }
    .mu-btn-restrict:hover {
      background: #b20710;
      transform: translateY(-1px);
      box-shadow: 0 4px 20px rgba(229,9,20,.35);
    }

    .mu-btn-unblock {
      background: transparent;
      color: rgba(255,255,255,.6);
      border: 1px solid rgba(255,255,255,.14);
      border-radius: 100px;
      padding: 7px 18px;
      font-family: 'Outfit', sans-serif;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: .4px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background .18s, border-color .18s, transform .14s;
    }
    .mu-btn-unblock:hover {
      background: rgba(255,255,255,.06);
      border-color: rgba(255,255,255,.3);
      transform: translateY(-1px);
    }

    .mu-status-blocked {
      animation: mu-pulseRed 2.2s ease-in-out infinite;
    }
  `;
  document.head.appendChild(s);
};
injectStyles();

/* ── Colour tokens — exact match to AdminAnalytics ── */
const ACCENT_RED   = '#E50914';
const ACCENT_GOLD  = '#C9A84C';
const ACCENT_SAGE  = '#6DBF8E';
const ACCENT_LILAC = '#A67CDB';

/* ── Section label — identical to AdminAnalytics ── */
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

/* ── Stat card — identical to AdminAnalytics ── */
const StatCard = ({ title, value, sub, icon: Icon, color, delay }) => (
  <div className={`mu-stat-card mu-fadeUp-${delay}`}>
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
      <div className="mu-glow-dot" style={{ background:color, marginTop:6 }}/>
    </div>
    <div style={{
      fontFamily:"'Playfair Display',serif",
      fontSize:42, fontWeight:700, color:'#fff',
      lineHeight:1, marginBottom:10, letterSpacing:'-1px',
    }}>{value ?? 0}</div>
    <div style={{ fontSize:12, color:'rgba(255,255,255,.35)', marginBottom:6 }}>{sub}</div>
    <div style={{
      fontSize:10, fontWeight:600, letterSpacing:'2.5px',
      textTransform:'uppercase', color, opacity:.8,
    }}>{title}</div>
    <div style={{
      position:'absolute', bottom:0, left:0, right:0, height:2,
      background:`linear-gradient(90deg,${color}88,transparent)`,
      borderRadius:'0 0 18px 18px',
    }}/>
  </div>
);

/* ── ManageUsers ── */
const ManageUsers = () => {
  const { user }          = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.ok) setUsers(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  const toggleStatus = async (userId, currentStatus) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/${userId}/status`,
        { method: 'PUT', headers: { Authorization: `Bearer ${user.token}` } }
      );
      if (res.ok) {
        setUsers(users.map(u =>
          u._id === userId
            ? { ...u, status: currentStatus === 'blocked' ? 'active' : 'blocked' }
            : u
        ));
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* Loading — same spinner as AdminAnalytics */
  if (!users || loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:16 }}>
      <div style={{
        width:36, height:36, borderRadius:'50%',
        border:`2px solid rgba(229,9,20,.15)`,
        borderTopColor: ACCENT_RED,
        animation:'mu-spin .75s linear infinite',
      }}/>
      <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:11, letterSpacing:'3px', color:'rgba(255,255,255,.25)', textTransform:'uppercase' }}>
        Loading Users
      </span>
    </div>
  );

  const activeCount  = users.filter(u => u.status !== 'blocked').length;
  const blockedCount = users.filter(u => u.status === 'blocked').length;
  const adminCount   = users.filter(u => u.role === 'admin').length;

  return (
    <div className="mu-root" style={{ display:'flex', flexDirection:'column', gap:36, color:'#fff' }}>

      {/* ── Header — same structure as AdminAnalytics ── */}
      <div className="mu-fadeUp-1" style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:20 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
            <div style={{ width:24, height:2, background:ACCENT_RED, borderRadius:2 }}/>
            <span style={{ fontSize:11, letterSpacing:'3px', textTransform:'uppercase', color:ACCENT_RED, fontWeight:600 }}>
              Admin Console
            </span>
          </div>
          <h1 style={{
            fontFamily:"'Playfair Display',serif",
            fontSize:'clamp(32px,5vw,52px)',
            fontWeight:900, margin:0, lineHeight:1,
            color:'#fff', letterSpacing:'-1px',
          }}>
            User Management
          </h1>
          <p style={{
            fontFamily:"'Outfit',sans-serif",
            fontSize:14, fontWeight:300,
            color:'rgba(255,255,255,.3)',
            margin:'6px 0 0', letterSpacing:'.5px',
          }}>
            Control roles, monitor statuses, and manage access.
          </p>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))', gap:16 }}>
        <StatCard delay={2} title="Total Users"   value={users.length}  sub="Registered accounts"    icon={Users}       color={ACCENT_SAGE}  />
        <StatCard delay={3} title="Active Users"  value={activeCount}   sub="Currently unrestricted"  icon={UserCheck}   color={ACCENT_LILAC} />
        <StatCard delay={4} title="Blocked Users" value={blockedCount}  sub="Restricted accounts"    icon={ShieldAlert}  color={ACCENT_RED}   />
        <StatCard delay={5} title="Admins"        value={adminCount}    sub="Elevated access roles"   icon={Crown}       color={ACCENT_GOLD}  />
      </div>

      {/* ── Table card ── */}
      <div className="mu-chart-card mu-fadeUp-3">
        <SectionLabel text="All Members" />

        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                {['User Details','Role','Subscription','Status','Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding:'10px 16px',
                    fontSize:10, fontWeight:600,
                    letterSpacing:'2.5px', textTransform:'uppercase',
                    color:'rgba(255,255,255,.25)',
                    borderBottom:'1px solid #1c1c20',
                    textAlign: i === 4 ? 'right' : 'left',
                    whiteSpace:'nowrap',
                    fontFamily:"'Outfit',sans-serif",
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {users.map((row, idx) => (
                <tr
                  key={row._id}
                  className="mu-row"
                  style={{ animation:`mu-fadeUp .45s cubic-bezier(.16,1,.3,1) ${0.1 + idx * 0.055}s both` }}
                >
                  {/* User details */}
                  <td style={tdStyle}>
                    <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                      <div style={{
                        width:40, height:40, borderRadius:10, flexShrink:0,
                        background:`${ACCENT_RED}14`, border:`1px solid ${ACCENT_RED}28`,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontFamily:"'Playfair Display',serif",
                        fontSize:18, fontWeight:900, color:ACCENT_RED,
                      }}>
                        {row.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ margin:0, fontSize:14, fontWeight:500, color:'rgba(255,255,255,.85)' }}>
                          {row.name}
                        </p>
                        <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:4 }}>
                          <Mail size={11} color="rgba(255,255,255,.25)"/>
                          <span style={{ fontSize:11, color:'rgba(255,255,255,.28)', letterSpacing:'.3px' }}>
                            {row.email}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td style={tdStyle}>
                    <span style={{
                      display:'inline-flex', alignItems:'center', gap:5,
                      padding:'4px 12px', borderRadius:100,
                      fontSize:10, fontWeight:600, letterSpacing:'1.5px', textTransform:'uppercase',
                      ...(row.role === 'admin'
                        ? { background:`${ACCENT_GOLD}12`, color:ACCENT_GOLD, border:`1px solid ${ACCENT_GOLD}28` }
                        : { background:'rgba(255,255,255,.05)', color:'rgba(255,255,255,.3)', border:'1px solid rgba(255,255,255,.08)' }
                      ),
                    }}>
                      {row.role === 'admin' && <Crown size={10}/>}
                      {row.role}
                    </span>
                  </td>

                  {/* Subscription */}
                  <td style={tdStyle}>
                    {row.subscription?.isActive ? (
                      <div>
                        <p style={{ margin:0, fontSize:13, fontWeight:600, color:ACCENT_SAGE, textTransform:'capitalize' }}>
                          {row.subscription.plan}
                        </p>
                        <p style={{ margin:'3px 0 0', fontSize:10, color:'rgba(255,255,255,.25)', letterSpacing:'1px' }}>
                          Expires {new Date(row.subscription.endDate).toLocaleDateString()}
                        </p>
                      </div>
                    ) : (
                      <span style={{
                        fontSize:11, color:'rgba(255,255,255,.2)',
                        background:'rgba(255,255,255,.03)',
                        border:'1px solid rgba(255,255,255,.07)',
                        borderRadius:6, padding:'4px 10px', fontStyle:'italic',
                      }}>
                        No active plan
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td style={tdStyle}>
                    {row.status !== 'blocked' ? (
                      <div style={{
                        display:'inline-flex', alignItems:'center', gap:6,
                        padding:'5px 13px', borderRadius:100, fontSize:11, fontWeight:600,
                        color:ACCENT_SAGE, background:`${ACCENT_SAGE}12`, border:`1px solid ${ACCENT_SAGE}28`,
                      }}>
                        <ShieldCheck size={13}/> Active
                      </div>
                    ) : (
                      <div className="mu-status-blocked" style={{
                        display:'inline-flex', alignItems:'center', gap:6,
                        padding:'5px 13px', borderRadius:100, fontSize:11, fontWeight:600,
                        color:ACCENT_RED, background:`${ACCENT_RED}10`, border:`1px solid ${ACCENT_RED}28`,
                      }}>
                        <ShieldAlert size={13}/> Blocked
                      </div>
                    )}
                  </td>

                  {/* Actions */}
                  <td style={{ ...tdStyle, textAlign:'right' }}>
                    {row._id !== user._id ? (
                      row.status === 'blocked' ? (
                        <button className="mu-btn-unblock" onClick={() => toggleStatus(row._id, row.status)}>
                          <Unlock size={12}/> Unblock Access
                        </button>
                      ) : (
                        <button className="mu-btn-restrict" onClick={() => toggleStatus(row._id, row.status)}>
                          <Lock size={12}/> Restrict User
                        </button>
                      )
                    ) : (
                      <span style={{ fontSize:11, color:'rgba(255,255,255,.2)', fontStyle:'italic', letterSpacing:'.5px' }}>
                        ● Your Account
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding:'60px 20px', textAlign:'center' }}>
                    <Users size={32} color="rgba(255,255,255,.1)" style={{ marginBottom:12 }}/>
                    <p style={{ fontSize:13, color:'rgba(255,255,255,.2)', margin:0, fontFamily:"'Outfit',sans-serif" }}>
                      No users found.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

const tdStyle = {
  padding: '16px',
  verticalAlign: 'middle',
};

export default ManageUsers;