import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, Calendar, Clock, BookOpen, Search } from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import { PageHero, Card, Badge, LoadingScreen, Pagination, EmptyState } from '../components/ui';
import { sermonsAPI } from '../services/api';
import { mockSermons, paginateMock } from '../services/mock/mockData';

const PER_PAGE = 9;
const SERIES_OPTIONS = ['All', ...new Set(mockSermons.map((s) => s.series).filter(Boolean))];

const formatDuration = (seconds) => {
  const s = Number(seconds) || 3600;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m} min`;
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

// Apply the active search + series filters to a list (used for the mock fallback)
const applyFilters = (list, searchQuery, selectedSeries) => {
  let filtered = list;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.title?.toLowerCase().includes(q) ||
        (s.speaker || s.preacher)?.toLowerCase().includes(q) ||
        s.series?.toLowerCase().includes(q) ||
        (s.tags && s.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }
  if (selectedSeries !== 'All') {
    filtered = filtered.filter((s) => s.series === selectedSeries);
  }
  return filtered;
};

const SermonsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeries, setSelectedSeries] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState({ data: [], pagination: null });

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = {
      page,
      limit: PER_PAGE,
      status: 'PUBLISHED',
      search: searchQuery || undefined,
      series: selectedSeries !== 'All' ? selectedSeries : undefined,
    };

    sermonsAPI
      .getSermons(params)
      .then((res) => {
        if (!active) return;
        const items = res.data?.data;
        const pagination = res.data?.pagination;
        if (Array.isArray(items) && items.length > 0) {
          const formatted = items.map((s) => ({
            ...s,
            speaker: s.speaker || s.preacher || 'Dr. Arome Osaghae',
            preacher: s.preacher || s.speaker || 'Dr. Arome Osaghae',
            preachedAt: s.preachedAt || s.sermonDate || new Date().toISOString(),
            duration: s.duration || 3600,
            tags: Array.isArray(s.tags) ? s.tags : s.series ? [s.series] : ['Word'],
            thumbnailUrl: s.thumbnailUrl || '/sermon-bg.jpg',
            youtubeUrl: s.youtubeUrl || s.videoUrl || '#',
          }));
          setResult({ data: formatted, pagination });
        } else {
          setResult(paginateMock(applyFilters(mockSermons, searchQuery, selectedSeries), page, PER_PAGE));
        }
      })
      .catch(() => {
        if (!active) return;
        setResult(paginateMock(applyFilters(mockSermons, searchQuery, selectedSeries), page, PER_PAGE));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchQuery, selectedSeries, page]);

  return (
    <PublicLayout>
      <PageHero
        title="Sermons & Messages"
        subtitle="Dive deep into the Word of God through teachings from Rev Paschal Chukwudi and ministers of the RCN network."
        breadcrumb={['Home', 'Sermons']}
        bgImage="/sermon-bg.jpg"
      />

      <section className="pt-8 pb-16 md:pb-24 bg-[#FAF8F2] dark:bg-transparent">
        <div className="container-custom">
          {/* Search + Series filter */}
          <div className="flex flex-col md:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search sermons by title, speaker or series..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="input-base pl-10"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {SERIES_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSelectedSeries(s);
                    setPage(1);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedSeries === s
                      ? 'bg-accent text-white shadow-sm'
                      : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:border-accent'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingScreen message="Loading sermons..." />
          ) : result.data.length === 0 ? (
            <EmptyState icon={BookOpen} title="No sermons found" message="Try adjusting your search or filters" />
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {result.data.map((sermon) => (
                  <Link
                    key={sermon.id}
                    to={`/sermons/${sermon.id}`}
                    className="block group h-full focus:outline-none focus:ring-2 focus:ring-[#D4A84F] rounded-2xl"
                  >
                    <Card hover className="h-full flex flex-col overflow-hidden">
                      {/* Thumbnail */}
                      <div className="relative aspect-video w-full bg-[#F0EDE5] dark:bg-[#141F36] overflow-hidden">
                        <img
                          src={sermon.thumbnailUrl}
                          alt={sermon.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-primary/20 group-hover:bg-primary/10 transition-colors duration-300" />
                        <div className="absolute top-3 left-3 flex gap-2">
                          <Badge variant="accent">{sermon.series || 'Apostolic'}</Badge>
                          {sermon.hasTranscript && <Badge variant="gold">Transcript</Badge>}
                        </div>
                        <div className="absolute bottom-3 right-3">
                          <div className="w-11 h-11 rounded-full bg-accent/90 flex items-center justify-center backdrop-blur-sm shadow-md group-hover:scale-110 transition-transform">
                            <PlayCircle className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        {sermon.duration ? (
                          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full">
                            <Clock className="w-3 h-3" />
                            {formatDuration(sermon.duration)}
                          </div>
                        ) : null}
                      </div>

                      {/* Info */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-semibold text-[#252525] dark:text-white text-base mb-1.5 group-hover:text-accent transition-colors line-clamp-2">
                            {sermon.title}
                          </h3>
                          <p className="text-sm font-medium text-[#6B7280] dark:text-gray-300 mb-2">
                            {sermon.preacher || sermon.speaker}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-gray-400">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(sermon.preachedAt || sermon.sermonDate || sermon.date)}
                          </span>
                          {sermon.tags?.length ? (
                            <span>{sermon.tags.slice(0, 2).join(' · ')}</span>
                          ) : null}
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>

              <Pagination
                pagination={result.pagination}
                onPageChange={(p) => {
                  setPage(p);
                  window.scrollTo(0, 0);
                }}
              />
            </>
          )}
        </div>
      </section>
    </PublicLayout>
  );
};

export default SermonsPage;
