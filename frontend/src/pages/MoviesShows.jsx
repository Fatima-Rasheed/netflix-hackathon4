import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CTASection from '../components/CTASection';
import FeaturedBanner from '../components/FeaturedBanner';
import CategoryGrid from '../components/CategoryGrid';
import Top10Grid from '../components/Top10Grid';
import MediaSlider from '../components/MediaSlider';

const BASE_URL = 'http://localhost:5000/api/videos';
const DEMO_LINK = 'https://www.w3schools.com/html/mov_bbb.mp4';

const top10Categories = [
  { name: 'Action',     images: ['https://image.tmdb.org/t/p/w200/nJUHX3XL1jMkk8honUZnUmudFb9.jpg', 'https://image.tmdb.org/t/p/w200/hYqOjJ7Gh1fbqXrxlIao1g8ZehF.jpg', 'https://image.tmdb.org/t/p/w200/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', 'https://image.tmdb.org/t/p/w200/c24sv2weTHPsmDa7jEMN0m2P3RT.jpg'] },
  { name: 'Adventure',  images: ['https://image.tmdb.org/t/p/w200/yF1eOkaYvwiORauRCPWznV9xVvi.jpg', 'https://image.tmdb.org/t/p/w200/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg', 'https://image.tmdb.org/t/p/w200/AtsgWhDnHTq68L0lLsUrCnM7TjG.jpg', 'https://image.tmdb.org/t/p/w200/nJUHX3XL1jMkk8honUZnUmudFb9.jpg'] },
  { name: 'Comedy',     images: ['https://image.tmdb.org/t/p/w200/AtsgWhDnHTq68L0lLsUrCnM7TjG.jpg', 'https://image.tmdb.org/t/p/w200/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg', 'https://image.tmdb.org/t/p/w200/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', 'https://image.tmdb.org/t/p/w200/hYqOjJ7Gh1fbqXrxlIao1g8ZehF.jpg'] },
  { name: 'Drama',      images: ['https://image.tmdb.org/t/p/w200/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', 'https://image.tmdb.org/t/p/w200/qJ2tW6WMUDux911r6m7haRef0WH.jpg', 'https://image.tmdb.org/t/p/w200/c24sv2weTHPsmDa7jEMN0m2P3RT.jpg', 'https://image.tmdb.org/t/p/w200/nJUHX3XL1jMkk8honUZnUmudFb9.jpg'] },
];

const fetchVideos = async (type, section = null) => {
  const params = new URLSearchParams({ type });
  if (section) params.append('section', section);
  const res = await fetch(`${BASE_URL}?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to fetch ${type}${section ? `/${section}` : ''}`);
  const data = await res.json();
  return data.map(item => ({
    ...item,
    videoUrl: item.videoUrl || DEMO_LINK,
    poster: item.thumbnailUrl || item.poster,
  }));
};

// ── Shared left-accent heading — matches "Our Genres" style ──────────────────
const SectionHeading = ({ label, highlight }) => (
  <div className="max-w-[1400px] mx-auto w-full px-8 pt-10 pb-4 flex items-center gap-3">
    {highlight ? (
      <span className="bg-brand-red text-white font-bold text-xl tracking-wide px-5 py-1.5 rounded">
        {label}
      </span>
    ) : (
      <>
        <span className="block w-1 h-7 rounded bg-brand-red shrink-0" />
        <span className="text-white font-bold text-xl tracking-wide">{label}</span>
      </>
    )}
  </div>
);
// ── Coming Soon placeholder for empty sliders ────────────────────────────────
const ComingSoon = ({ label }) => (
  <div className="max-w-[1400px] mx-auto w-full px-8 py-5 flex items-center gap-3">
    <span className="block w-1 h-5 rounded bg-brand-red shrink-0 opacity-50" />
    <span className="text-gray-400 text-sm font-medium italic">{label} — Coming Soon</span>
  </div>
);

// ── Slider group ─────────────────────────────────────────────────────────────
const SliderGroup = ({ type, sliders }) => {
  const [data, setData] = React.useState({});
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    const loadAll = async () => {
      try {
        const results = await Promise.all(
          sliders.map(({ section }) => fetchVideos(type, section))
        );
        const mapped = {};
        sliders.forEach(({ title }, i) => {
          mapped[title] = results[i];
        });
        setData(mapped);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [type]);

  if (loading) return <p className="text-center text-gray-400 py-8">Loading {type}s...</p>;
  if (error)   return <p className="text-center text-red-400 py-8">{error}</p>;

  return (
    <>
      {sliders.map(({ title, showRatings }) =>
        data[title]?.length > 0
          ? <MediaSlider key={title} title={title} mediaList={data[title]} showRatings={!!showRatings} />
          : <ComingSoon key={title} label={title} />
      )}
    </>
  );
};

// ── Slider config ─────────────────────────────────────────────────────────────
const MOVIE_SLIDERS = [
  { title: 'Trending Now',        section: 'trending'                    },
  { title: 'New Releases',        section: 'new'                         },
  { title: 'Must - Watch Movies', section: 'must-watch', showRatings: true },
];

const SHOW_SLIDERS = [
  { title: 'Trending Shows Now',  section: 'trending'                    },
  { title: 'New Released Shows',  section: 'new'                         },
  { title: 'Must - Watch Shows',  section: 'must-watch', showRatings: true },
];
// ─────────────────────────────────────────────────────────────────────────────

const MoviesShows = () => (
  <div className="min-h-screen flex flex-col font-body bg-bg-main text-white">
    <Navbar />

    <main className="flex-1 pb-16">
      <FeaturedBanner />

      {/* ───── MOVIES SECTION ───── */}
      <SectionHeading label="Movies" highlight/>

      <div className="-mt-4">
        <CategoryGrid title="Our Genres" description={false} />
      </div>

      <SectionHeading label="Popular Top 10 In Genres" />
      <Top10Grid categories={top10Categories} />

      <SliderGroup type="movie" sliders={MOVIE_SLIDERS} />

      {/* ───── SHOWS SECTION ───── */}
      <SectionHeading label="Shows" highlight />

      <div className="-mt-4">
        <CategoryGrid title="Our Genres" description={false} />
      </div>

      <SectionHeading label="Popular Top 10 In Genres" />
      <Top10Grid categories={top10Categories} />

      <SliderGroup type="show" sliders={SHOW_SLIDERS} />

      <CTASection />
    </main>

    <Footer />
  </div>
);

export default MoviesShows;