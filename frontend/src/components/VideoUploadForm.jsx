import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { UploadCloud, X } from 'lucide-react';

const GENRES     = ['Action', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Thriller', 'Sci-Fi', 'Documentary', 'Adventure'];
const CATEGORIES = ['Movie', 'Show'];
const SECTIONS   = ['Trending', 'New', 'Must-Watch'];
const VISIBILITIES = ['public', 'private'];

const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// Upload a single file directly to Cloudinary
const uploadToCloudinary = async (file, resourceType, onProgress) => {
  const data = new FormData();
  data.append('file',           file);
  data.append('upload_preset',  UPLOAD_PRESET);
  data.append('folder',         `streamify/${resourceType === 'video' ? 'videos' : 'thumbnails'}`);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      const res = JSON.parse(xhr.responseText);
      if (xhr.status === 200) resolve(res.secure_url);
      else reject(new Error(res.error?.message || 'Cloudinary upload failed'));
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(data);
  });
};

const VideoUploadForm = ({ onSuccess, onCancel }) => {
  const { user } = useContext(AuthContext);

  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState(null);
  const [thumbnailProgress, setThumbnailProgress] = useState(0);
  const [videoProgress, setVideoProgress]   = useState(0);
  const [stage, setStage]                   = useState(''); // 'thumbnail' | 'video' | 'saving'

  const [formData, setFormData] = useState({
    category:    'Movie',
    section:     'Trending',
    title:       '',
    description: '',
    releaseYear: new Date().getFullYear(),
    duration:    '',
    visibility:  'public',
  });

  const [selectedGenres, setSelectedGenres] = useState([]);
  const [thumbnailFile,  setThumbnailFile]  = useState(null);
  const [videoFile,      setVideoFile]      = useState(null);

  const toggleGenre = (genre) => {
    setSelectedGenres(prev =>
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category)          return setError('Select Movie or Show');
    if (!formData.section)           return setError('Select a Section');
    if (selectedGenres.length === 0) return setError('Select at least one genre');
    if (!thumbnailFile)              return setError('Thumbnail is required');
    if (!videoFile)                  return setError('Video is required');

    setLoading(true);
    setError(null);

    try {
      // 1️⃣ Upload thumbnail directly to Cloudinary
      setStage('thumbnail');
      const thumbnailUrl = await uploadToCloudinary(thumbnailFile, 'image', setThumbnailProgress);

      // 2️⃣ Upload video directly to Cloudinary
      setStage('video');
      const videoUrl = await uploadToCloudinary(videoFile, 'video', setVideoProgress);

      // 3️⃣ Save metadata to your backend
      setStage('saving');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/videos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          type:        formData.category.toLowerCase(),
          section:     formData.section.toLowerCase(),
          title:       formData.title,
          description: formData.description,
          genre:       selectedGenres.join(','),
          releaseYear: formData.releaseYear,
          duration:    formData.duration,
          visibility:  formData.visibility,
          thumbnailUrl,
          videoUrl,
        }),
      });

      if (res.ok) {
        onSuccess(await res.json());
      } else {
        const err = await res.json();
        setError(err.message || 'Failed to save video');
      }

    } catch (err) {
      console.error(err);
      setError(err.message || 'Upload failed');
    } finally {
      setLoading(false);
      setStage('');
    }
  };

  return (
    <div className="bg-bg-card border border-border-card rounded-2xl p-6 shadow-2xl relative w-full max-w-4xl max-h-[90vh] overflow-y-auto">

      <button onClick={onCancel} className="absolute top-6 right-6 text-text-muted hover:text-white">
        <X size={20} />
      </button>

      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <UploadCloud className="text-red-500" /> Upload Content
      </h2>

      {error && (
        <div className="bg-red-500/10 text-red-500 p-3 rounded mb-4 text-sm">{error}</div>
      )}

      {/* Progress UI */}
      {loading && (
        <div className="bg-[#111] border border-[#222] rounded-xl p-4 mb-5 flex flex-col gap-3">
          <p className="text-white text-sm font-semibold">
            {stage === 'thumbnail' && '📸 Uploading thumbnail...'}
            {stage === 'video'     && '🎬 Uploading video to Cloudinary...'}
            {stage === 'saving'    && '💾 Saving to database...'}
          </p>

          {stage === 'thumbnail' && (
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div className="bg-red-500 h-2 rounded-full transition-all" style={{ width: `${thumbnailProgress}%` }} />
            </div>
          )}

          {stage === 'video' && (
            <>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div className="bg-red-500 h-2 rounded-full transition-all" style={{ width: `${videoProgress}%` }} />
              </div>
              <p className="text-gray-400 text-xs text-right">{videoProgress}%</p>
            </>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        {/* CATEGORY */}
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Category</label>
          <div className="flex gap-3">
            {CATEGORIES.map(cat => (
              <button key={cat} type="button"
                onClick={() => setFormData({ ...formData, category: cat })}
                className={`px-4 py-2 rounded font-medium transition ${formData.category === cat ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >{cat}</button>
            ))}
          </div>
        </div>

        {/* SECTION */}
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Section</label>
          <div className="flex gap-3">
            {SECTIONS.map(sec => (
              <button key={sec} type="button"
                onClick={() => setFormData({ ...formData, section: sec })}
                className={`px-4 py-2 rounded font-medium transition ${formData.section === sec ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >{sec}</button>
            ))}
          </div>
        </div>

        {/* VISIBILITY */}
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Visibility</label>
          <div className="flex gap-3">
            {VISIBILITIES.map(v => (
              <button key={v} type="button"
                onClick={() => setFormData({ ...formData, visibility: v })}
                className={`px-4 py-2 rounded capitalize font-medium transition ${formData.visibility === v ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >{v}</button>
            ))}
          </div>
        </div>

        {/* TITLE */}
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Title</label>
          <input type="text" name="title" placeholder="Enter title"
            value={formData.title} onChange={handleChange} required
            className="w-full p-3 bg-gray-900 text-white rounded border border-gray-700 focus:outline-none focus:border-red-500"
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Description</label>
          <textarea name="description" placeholder="Enter description"
            value={formData.description} onChange={handleChange} rows={3} required
            className="w-full p-3 bg-gray-900 text-white rounded border border-gray-700 focus:outline-none focus:border-red-500 resize-none"
          />
        </div>

        {/* GENRES */}
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Genres</label>
          <div className="flex flex-wrap gap-2">
            {GENRES.map(g => (
              <button key={g} type="button" onClick={() => toggleGenre(g)}
                className={`px-3 py-1 rounded text-sm font-medium transition ${selectedGenres.includes(g) ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >{g}</button>
            ))}
          </div>
        </div>

        {/* YEAR + DURATION */}
        <div className="flex gap-3">
          <div className="w-full">
            <label className="text-sm text-gray-400 mb-2 block">Release Year</label>
            <input type="number" name="releaseYear" value={formData.releaseYear} onChange={handleChange}
              className="w-full p-3 bg-gray-900 text-white rounded border border-gray-700 focus:outline-none focus:border-red-500"
            />
          </div>
          <div className="w-full">
            <label className="text-sm text-gray-400 mb-2 block">Duration</label>
            <input type="text" name="duration" placeholder="e.g. 1h 30m" value={formData.duration} onChange={handleChange}
              className="w-full p-3 bg-gray-900 text-white rounded border border-gray-700 focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* FILES */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-2 block">Thumbnail Image</label>
            <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-gray-700 rounded-xl cursor-pointer hover:border-red-500 transition">
              <span className="text-gray-400 text-sm">{thumbnailFile ? thumbnailFile.name : 'Click to select thumbnail (JPG, PNG, WEBP)'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setThumbnailFile(e.target.files[0])} />
            </label>
            {thumbnailFile && <p className="text-green-500 text-xs mt-1">✓ {thumbnailFile.name}</p>}
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-2 block">Video File</label>
            <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-gray-700 rounded-xl cursor-pointer hover:border-red-500 transition">
              <span className="text-gray-400 text-sm">{videoFile ? videoFile.name : 'Click to select video (MP4, MOV, AVI, MKV)'}</span>
              <input type="file" accept="video/*" className="hidden" onChange={(e) => setVideoFile(e.target.files[0])} />
            </label>
            {videoFile && <p className="text-green-500 text-xs mt-1">✓ {videoFile.name}</p>}
          </div>
        </div>

        {/* SUBMIT */}
        <button type="submit" disabled={loading}
          className="bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold transition"
        >
          {loading ? 'Uploading...' : 'Upload Video'}
        </button>

      </form>
    </div>
  );
};

export default VideoUploadForm;