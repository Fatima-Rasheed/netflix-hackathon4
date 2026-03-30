// ── Lazy-load to avoid circular dependency ────────────────────────────────────
const getModel = () => require('../models/Video');

// ✅ GET VIDEOS — supports ?search=, ?type=, ?section=
const getVideos = async (req, res) => {
    const Video = getModel();
    try {
        const { type, section, search } = req.query;

        // ── Search mode ────────────────────────────────────────────────────
        if (search && search.trim()) {
            const regex = new RegExp(search.trim(), 'i');

            const results = await Video.find({
                visibility: 'public',
                $or: [
                    { title:       regex },
                    { description: regex },
                    { genre:       regex },
                ],
            })
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();

            const normalised = results.map(v => ({
                ...v,
                year:   v.releaseYear,
                poster: v.thumbnailUrl,
            }));

            return res.json(normalised);
        }

        // ── Browse mode ────────────────────────────────────────────────────
        const query = { visibility: 'public' };

        if (type) {
            query.type = type.toLowerCase().trim();
        }

        if (section) {
            // Normalise: accept must-watch / must_watch / mustwatch variants
            const raw = section.toLowerCase().trim();
            const sectionMap = {
                'trending':   'trending',
                'new':        'new',
                'must-watch': 'must-watch',
                'must_watch': 'must-watch',
                'mustwatch':  'must-watch',
                'must watch': 'must-watch',
            };
            query.section = sectionMap[raw] || raw;
        }

        console.log('[getVideos] query:', query);

        const videos = await Video.find(query).sort({ createdAt: -1 });
        res.json(videos);

    } catch (error) {
        console.error('[getVideos] ❌', error.message);
        res.status(500).json({ message: error.message });
    }
};

// ✅ GET ADMIN VIDEOS
const getAdminVideos = async (req, res) => {
    const Video = getModel();
    try {
        const videos = await Video.find().sort({ createdAt: -1 });
        res.json(videos);
    } catch (error) {
        console.error('[getAdminVideos] ❌', error.message);
        res.status(500).json({ message: error.message });
    }
};

// ✅ CREATE VIDEO
const createVideo = async (req, res) => {
    const Video = getModel();
    try {
        const {
            title,
            description,
            genre,
            releaseYear,
            duration,
            visibility,
            type,
            section,
            thumbnailUrl,
            videoUrl,
        } = req.body;

        if (!thumbnailUrl || !videoUrl) {
            return res.status(400).json({ message: 'File URLs missing' });
        }

        const video = new Video({
            title,
            description,
            genre:      genre ? genre.split(',').map(g => g.trim()) : [],
            releaseYear,
            duration,
            visibility: visibility || 'public',
            type:       type.toLowerCase().trim(),
            section:    section ? section.toLowerCase().trim() : 'trending',
            thumbnailUrl,
            videoUrl,
            createdBy:  req.user._id,
        });

        const saved = await video.save();
        res.status(201).json(saved);
    } catch (error) {
        console.error('[createVideo] ❌', error.message);
        res.status(500).json({ message: error.message });
    }
};

// ✅ UPDATE VIDEO
const updateVideo = async (req, res) => {
    const Video = getModel();
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ message: 'Video not found' });

        const updated = await Video.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        res.json(updated);
    } catch (error) {
        console.error('[updateVideo] ❌', error.message);
        res.status(500).json({ message: error.message });
    }
};

// ✅ DELETE VIDEO
const deleteVideo = async (req, res) => {
    const Video = getModel();
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ message: 'Video not found' });

        await Video.findByIdAndDelete(req.params.id);
        res.json({ message: 'Video deleted successfully' });
    } catch (error) {
        console.error('[deleteVideo] ❌', error.message);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getVideos,
    getAdminVideos,
    createVideo,
    updateVideo,
    deleteVideo,
};