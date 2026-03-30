import React, { useEffect, useState, useContext } from 'react';
import { Plus, Film, Eye, Star, Clock, Trash, Edit3, EyeOff, Search, LayoutGrid, List } from 'lucide-react';
import VideoUploadForm from '../../components/VideoUploadForm';
import EditVideoModal from '../../components/EditVideoModal';
import { AuthContext } from '../../context/AuthContext';

/* ── Inject styles ── */
const injectStyles = () => {
  if (document.getElementById('mc-styles')) return;
  const s = document.createElement('style');
  s.id = 'mc-styles';
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Outfit:wght@300;400;500;600&display=swap');

    @keyframes mc-up {
      from { opacity:0; transform:translateY(24px); }
      to   { opacity:1; transform:translateY(0); }
    }
    @keyframes mc-spin {
      to { transform:rotate(360deg); }
    }
    @keyframes mc-fade {
      from { opacity:0; }
      to   { opacity:1; }
    }

    .mc-root { font-family:'Outfit',sans-serif; color:#fff; }

    .mc-u1 { animation: mc-up .55s cubic-bezier(.16,1,.3,1) .04s both; }
    .mc-u2 { animation: mc-up .55s cubic-bezier(.16,1,.3,1) .12s both; }
    .mc-u3 { animation: mc-up .55s cubic-bezier(.16,1,.3,1) .20s both; }

    .mc-upload-btn {
      display:flex; align-items:center; gap:8px;
      background:#E50914; color:#fff;
      border:none; cursor:pointer;
      padding:11px 22px; border-radius:12px;
      font-family:'Outfit',sans-serif; font-size:13px; font-weight:600;
      letter-spacing:.3px;
      box-shadow:0 4px 20px rgba(229,9,20,.35);
      transition: transform .2s, box-shadow .2s, background .2s;
    }
    .mc-upload-btn:hover {
      background:#c9070f;
      transform:translateY(-2px);
      box-shadow:0 8px 28px rgba(229,9,20,.45);
    }
    .mc-upload-btn:active { transform:scale(.97); }

    .mc-search-wrap {
      position:relative; display:flex; align-items:center;
    }
    .mc-search-input {
      background:#111113; border:1px solid #1f1f23;
      border-radius:12px; padding:10px 16px 10px 40px;
      color:#fff; font-family:'Outfit',sans-serif; font-size:13px;
      outline:none; width:220px; transition:border-color .2s, width .3s;
    }
    .mc-search-input::placeholder { color:rgba(255,255,255,.25); }
    .mc-search-input:focus { border-color:#2e2e36; width:270px; }

    .mc-view-btn {
      width:36px; height:36px; border-radius:10px;
      border:1px solid #1f1f23; background:#111113;
      display:flex; align-items:center; justify-content:center;
      cursor:pointer; transition:background .2s, border-color .2s;
      color:rgba(255,255,255,.35);
    }
    .mc-view-btn.active { background:#1e1e22; border-color:#2e2e36; color:#fff; }
    .mc-view-btn:hover  { background:#1a1a1e; color:rgba(255,255,255,.7); }

    /* ── Video card ── */
    .mc-card {
      background:#111113;
      border:1px solid #1f1f23;
      border-radius:18px;
      overflow:hidden;
      transition:border-color .3s, transform .3s, box-shadow .3s;
      display:flex; flex-direction:column;
      animation: mc-up .5s cubic-bezier(.16,1,.3,1) both;
    }
    .mc-card:hover {
      border-color:#2e2e36;
      transform:translateY(-4px);
      box-shadow:0 20px 50px rgba(0,0,0,.55);
    }

    .mc-thumb-overlay {
      position:absolute; inset:0;
      background:rgba(0,0,0,.72);
      opacity:0; display:flex; align-items:center; justify-content:center; gap:12px;
      transition:opacity .25s;
      backdrop-filter:blur(4px);
    }
    .mc-card:hover .mc-thumb-overlay { opacity:1; }

    .mc-action-btn {
      width:42px; height:42px; border-radius:50%;
      border:1px solid rgba(255,255,255,.15);
      background:rgba(255,255,255,.08);
      display:flex; align-items:center; justify-content:center;
      cursor:pointer; transition:transform .2s, background .2s;
      color:#fff;
    }
    .mc-action-btn:hover { transform:scale(1.12); background:rgba(255,255,255,.16); }
    .mc-action-btn.danger { background:rgba(229,9,20,.18); border-color:rgba(229,9,20,.3); }
    .mc-action-btn.danger:hover { background:rgba(229,9,20,.32); }

    /* List row */
    .mc-list-row {
      background:#111113;
      border:1px solid #1f1f23;
      border-radius:14px;
      display:flex; align-items:center; gap:16px;
      padding:14px 18px;
      transition:border-color .25s, background .25s;
      animation: mc-up .45s cubic-bezier(.16,1,.3,1) both;
    }
    .mc-list-row:hover { border-color:#2e2e36; background:#151518; }

    .mc-genre-pill {
      font-size:10px; font-weight:600;
      letter-spacing:1px; text-transform:uppercase;
      padding:3px 10px; border-radius:100px;
      background:rgba(255,255,255,.05);
      border:1px solid rgba(255,255,255,.08);
      color:rgba(255,255,255,.45);
    }

    .mc-vis-badge {
      font-size:9px; font-weight:700;
      letter-spacing:1.5px; text-transform:uppercase;
      padding:3px 9px; border-radius:100px;
    }

    /* Empty state */
    .mc-empty {
      background:#111113; border:1px solid #1f1f23;
      border-radius:20px; padding:80px 40px;
      text-align:center; display:flex;
      flex-direction:column; align-items:center;
    }
  `;
  document.head.appendChild(s);
};
injectStyles();

/* ── Constants ── */
const RED  = '#E50914';
const SAGE = '#6DBF8E';

/* ── Section Label ── */
const SectionLabel = ({ text }) => (
  <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
    <div style={{ width:3, height:20, background:`linear-gradient(180deg,${RED},transparent)`, borderRadius:2 }}/>
    <span style={{ fontSize:11, fontWeight:600, letterSpacing:'3px', textTransform:'uppercase', color:'rgba(255,255,255,.38)' }}>{text}</span>
    <div style={{ flex:1, height:1, background:'linear-gradient(90deg,#252528,transparent)' }}/>
  </div>
);

/* ── Loading ── */
const LoadingScreen = () => (
  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:16 }}>
    <div style={{ width:36, height:36, borderRadius:'50%', border:`2px solid rgba(229,9,20,.15)`, borderTopColor:RED, animation:'mc-spin .75s linear infinite' }}/>
    <span style={{ fontSize:11, letterSpacing:'3px', color:'rgba(255,255,255,.25)', textTransform:'uppercase' }}>Loading Content</span>
  </div>
);

/* ── ManageContent ── */
const ManageContent = () => {
  const { user } = useContext(AuthContext);
  const [videos, setVideos]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal]     = useState(false);
  const [editingVideo, setEditingVideo]       = useState(null);
  const [search, setSearch]               = useState('');
  const [viewMode, setViewMode]           = useState('grid'); // 'grid' | 'list'

  const fetchVideos = async () => {
    try {
      if (!user?.token) return;
      const res = await fetch('http://localhost:5000/api/videos/admin', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (res.ok) setVideos(await res.json());
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user?.token) fetchVideos(); }, [user]);

  const handleUploadSuccess = (newVideo) => { setVideos([newVideo, ...videos]); setShowUploadModal(false); };
  const handleEditSuccess   = (updated)  => { setVideos(videos.map(v => v._id === updated._id ? updated : v)); setShowEditModal(false); setEditingVideo(null); };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/videos/${id}`, {
        method:'DELETE', headers:{ Authorization:`Bearer ${user.token}` }
      });
      if (res.ok) setVideos(videos.filter(v => v._id !== id));
    } catch(err) { console.error('Failed to delete video', err); }
  };

  const handleToggleVisibility = async (video) => {
    try {
      const newVis = video.visibility === 'public' ? 'private' : 'public';
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/videos/${video._id}`, {
        method:'PUT',
        headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${user.token}` },
        body: JSON.stringify({ visibility: newVis })
      });
      if (res.ok) { const upd = await res.json(); setVideos(videos.map(v => v._id === upd._id ? upd : v)); }
    } catch(err) { console.error('Failed to toggle visibility', err); }
  };

  const filtered = videos.filter(v => v.title?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <LoadingScreen />;

  return (
    <div className="mc-root" style={{ display:'flex', flexDirection:'column', gap:32 }}>

      {/* ── Header ── */}
      <div className="mc-u1" style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
            <div style={{ width:24, height:2, background:RED, borderRadius:2 }}/>
            <span style={{ fontSize:11, letterSpacing:'3px', textTransform:'uppercase', color:RED, fontWeight:600 }}>Content Management</span>
          </div>
          <h1 style={{
            fontFamily:"'Playfair Display',serif",
            fontSize:'clamp(28px,4vw,46px)',
            fontWeight:900, margin:0, lineHeight:1,
            color:'#fff', letterSpacing:'-1px',
          }}>Content Library</h1>
          <p style={{ fontSize:14, fontWeight:300, color:'rgba(255,255,255,.3)', margin:'8px 0 0' }}>
            {videos.length} title{videos.length !== 1 ? 's' : ''} in your catalog
          </p>
        </div>

        <button className="mc-upload-btn" onClick={() => setShowUploadModal(true)}>
          <Plus size={16}/> Upload New Video
        </button>
      </div>

      {/* ── Toolbar ── */}
      <div className="mc-u2" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        {/* Search */}
        <div className="mc-search-wrap">
          <Search size={14} style={{ position:'absolute', left:13, color:'rgba(255,255,255,.25)', pointerEvents:'none' }}/>
          <input
            className="mc-search-input"
            placeholder="Search titles…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* View toggle */}
        <div style={{ display:'flex', gap:6 }}>
          <button className={`mc-view-btn ${viewMode==='grid'?'active':''}`} onClick={() => setViewMode('grid')} title="Grid view">
            <LayoutGrid size={15}/>
          </button>
          <button className={`mc-view-btn ${viewMode==='list'?'active':''}`} onClick={() => setViewMode('list')} title="List view">
            <List size={15}/>
          </button>
        </div>
      </div>

      {/* ── Empty state ── */}
      {filtered.length === 0 ? (
        <div className="mc-empty mc-u3">
          <div style={{
            width:72, height:72, borderRadius:18,
            background:'rgba(229,9,20,.08)', border:'1px solid rgba(229,9,20,.18)',
            display:'flex', alignItems:'center', justifyContent:'center', marginBottom:24,
          }}>
            <Film size={32} color="rgba(229,9,20,.55)" strokeWidth={1.5}/>
          </div>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:700, color:'#fff', margin:'0 0 10px' }}>
            {search ? 'No results found' : 'No Content Yet'}
          </h3>
          <p style={{ fontSize:14, color:'rgba(255,255,255,.3)', maxWidth:340, margin:'0 0 28px', lineHeight:1.6 }}>
            {search ? `No titles match "${search}".` : 'Your library is empty. Upload your first video to get started.'}
          </p>
          {!search && (
            <button className="mc-upload-btn" onClick={() => setShowUploadModal(true)}>
              <Plus size={16}/> Upload Your First Video
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (

        /* ── Grid View ── */
        <div className="mc-u3" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:18 }}>
          {filtered.map((video, idx) => (
            <div key={video._id} className="mc-card" style={{ animationDelay:`${idx*0.05}s` }}>

              {/* Thumbnail */}
              <div style={{ position:'relative', aspectRatio:'16/9', overflow:'hidden' }}>
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform .5s', display:'block' }}
                  onMouseEnter={e => e.target.style.transform='scale(1.06)'}
                  onMouseLeave={e => e.target.style.transform='scale(1)'}
                />

                {/* Duration badge */}
                <div style={{
                  position:'absolute', top:10, left:10,
                  background:'rgba(0,0,0,.72)', backdropFilter:'blur(6px)',
                  borderRadius:8, padding:'3px 9px',
                  fontSize:11, fontWeight:600, color:'rgba(255,255,255,.85)',
                  display:'flex', alignItems:'center', gap:5, border:'1px solid rgba(255,255,255,.08)',
                }}>
                  <Clock size={11}/> {video.duration}
                </div>

                {/* Visibility badge */}
                <div style={{ position:'absolute', top:10, right:10 }}>
                  <span className="mc-vis-badge" style={{
                    background: video.visibility==='public' ? 'rgba(109,191,142,.15)' : 'rgba(201,168,76,.12)',
                    border:     `1px solid ${video.visibility==='public' ? 'rgba(109,191,142,.3)' : 'rgba(201,168,76,.25)'}`,
                    color:      video.visibility==='public' ? '#6DBF8E' : '#C9A84C',
                  }}>{video.visibility}</span>
                </div>

                {/* Action overlay */}
                <div className="mc-thumb-overlay">
                  <button className="mc-action-btn" title="Edit" onClick={() => { setEditingVideo(video); setShowEditModal(true); }}>
                    <Edit3 size={17}/>
                  </button>
                  <button className="mc-action-btn" title={video.visibility==='public'?'Make Private':'Make Public'} onClick={() => handleToggleVisibility(video)}>
                    {video.visibility==='public' ? <EyeOff size={17}/> : <Eye size={17}/>}
                  </button>
                  <button className="mc-action-btn danger" title="Delete" onClick={() => handleDelete(video._id)}>
                    <Trash size={17}/>
                  </button>
                </div>
              </div>

              {/* Card body */}
              <div style={{ padding:'18px 18px 16px', display:'flex', flexDirection:'column', flex:1 }}>
                <h3 style={{
                  fontFamily:"'Outfit',sans-serif", fontSize:15,
                  fontWeight:600, color:'#fff', margin:'0 0 10px',
                  whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
                }}>{video.title}</h3>

                {/* Genres */}
                <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:14 }}>
                  {video.genre?.map((g,i) => (
                    <span key={i} className="mc-genre-pill">{g.trim()}</span>
                  ))}
                </div>

                {/* Footer */}
                <div style={{
                  display:'flex', alignItems:'center', gap:14,
                  fontSize:12, color:'rgba(255,255,255,.3)',
                  marginTop:'auto', paddingTop:14,
                  borderTop:'1px solid #1a1a1e',
                }}>
                  <span style={{ display:'flex', alignItems:'center', gap:5 }}>
                    <Star size={12} color="#C9A84C"/> 0.0
                  </span>
                  <span style={{ display:'flex', alignItems:'center', gap:5 }}>
                    <Eye size={12}/> 0 views
                  </span>
                  <span style={{
                    marginLeft:'auto', fontSize:11, fontWeight:600,
                    letterSpacing:'1px', color:'rgba(255,255,255,.22)',
                  }}>{video.releaseYear}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      ) : (

        /* ── List View ── */
        <div className="mc-u3" style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {/* List header */}
          <div style={{
            display:'grid', gridTemplateColumns:'2fr 1fr 80px 80px 100px',
            padding:'8px 18px', gap:12,
            fontSize:10, fontWeight:600, letterSpacing:'2px',
            textTransform:'uppercase', color:'rgba(255,255,255,.22)',
          }}>
            <span>Title</span>
            <span>Genre</span>
            <span>Year</span>
            <span>Status</span>
            <span style={{ textAlign:'right' }}>Actions</span>
          </div>

          {filtered.map((video, idx) => (
            <div key={video._id} className="mc-list-row" style={{ animationDelay:`${idx*0.04}s` }}>

              {/* Thumb + title */}
              <div style={{ display:'flex', alignItems:'center', gap:14, flex:'2', minWidth:0 }}>
                <div style={{ width:72, height:42, borderRadius:8, overflow:'hidden', flexShrink:0 }}>
                  <img src={video.thumbnailUrl} alt={video.title} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                </div>
                <div style={{ minWidth:0 }}>
                  <p style={{ margin:0, fontSize:14, fontWeight:500, color:'rgba(255,255,255,.85)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                    {video.title}
                  </p>
                  <p style={{ margin:'3px 0 0', fontSize:11, color:'rgba(255,255,255,.28)', display:'flex', alignItems:'center', gap:5 }}>
                    <Clock size={10}/> {video.duration}
                  </p>
                </div>
              </div>

              {/* Genre */}
              <div style={{ flex:'1', display:'flex', flexWrap:'wrap', gap:4 }}>
                {video.genre?.slice(0,2).map((g,i) => (
                  <span key={i} className="mc-genre-pill">{g.trim()}</span>
                ))}
              </div>

              {/* Year */}
              <span style={{ fontSize:13, color:'rgba(255,255,255,.3)', width:80 }}>{video.releaseYear}</span>

              {/* Visibility */}
              <div style={{ width:80 }}>
                <span className="mc-vis-badge" style={{
                  background: video.visibility==='public' ? 'rgba(109,191,142,.1)' : 'rgba(201,168,76,.1)',
                  border:     `1px solid ${video.visibility==='public' ? 'rgba(109,191,142,.25)' : 'rgba(201,168,76,.2)'}`,
                  color:      video.visibility==='public' ? '#6DBF8E' : '#C9A84C',
                }}>{video.visibility}</span>
              </div>

              {/* Actions */}
              <div style={{ display:'flex', gap:8, justifyContent:'flex-end', width:100 }}>
                <button className="mc-action-btn" title="Edit" style={{ width:34, height:34 }} onClick={() => { setEditingVideo(video); setShowEditModal(true); }}>
                  <Edit3 size={15}/>
                </button>
                <button className="mc-action-btn" title="Toggle visibility" style={{ width:34, height:34 }} onClick={() => handleToggleVisibility(video)}>
                  {video.visibility==='public' ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
                <button className="mc-action-btn danger" title="Delete" style={{ width:34, height:34 }} onClick={() => handleDelete(video._id)}>
                  <Trash size={15}/>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* ── Upload Modal ── */}
      {showUploadModal && (
        <div style={{ position:'fixed', inset:0, zIndex:100, display:'flex', justifyContent:'center', alignItems:'center', padding:16 }}>
          <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.85)', backdropFilter:'blur(8px)' }} onClick={() => setShowUploadModal(false)}/>
          <VideoUploadForm onSuccess={handleUploadSuccess} onCancel={() => setShowUploadModal(false)}/>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {showEditModal && editingVideo && (
        <div style={{ position:'fixed', inset:0, zIndex:100, display:'flex', justifyContent:'center', alignItems:'center', padding:16 }}>
          <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.85)', backdropFilter:'blur(8px)' }} onClick={() => { setShowEditModal(false); setEditingVideo(null); }}/>
          <EditVideoModal video={editingVideo} onSuccess={handleEditSuccess} onCancel={() => { setShowEditModal(false); setEditingVideo(null); }}/>
        </div>
      )}

    </div>
  );
};

export default ManageContent;