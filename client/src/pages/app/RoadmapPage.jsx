import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Search,
  ChevronLeft,
} from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Modal } from '../../components/ui/Modal';
import { LinkButtons } from '../../components/ui/LinkButtons';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function RoadmapPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | remaining | completed
  const [channelFilter, setChannelFilter] = useState('All');
  const [openMonths, setOpenMonths] = useState({});
  const [activeLecture, setActiveLecture] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [bookPage, setBookPage] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['roadmap', slug],
    queryFn: async () => (await api.get(`/student/courses/${slug}/roadmap`)).data,
  });

  const leaveMutation = useMutation({
    mutationFn: (courseId) => api.delete(`/student/enroll/${courseId}`),
    onSuccess: () => {
      addToast('Left course');
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      navigate('/app');
    },
    onError: () => addToast('Failed to leave course', 'error'),
  });

  const progressMutation = useMutation({
    mutationFn: (payload) => api.patch('/student/progress', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', slug] });
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['my-stats'] });
      queryClient.invalidateQueries({ queryKey: ['my-revision'] });
      queryClient.invalidateQueries({ queryKey: ['my-bookmarks'] });
    },
    onError: () => addToast('Failed to save progress', 'error'),
  });

  const lectures = data?.lectures || [];
  const course = data?.course;

  const channels = useMemo(() => {
    const set = new Set(lectures.map((l) => l.channel).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [lectures]);

  const filtered = useMemo(() => {
    return lectures.filter((l) => {
      const isDone = Boolean(l.progress?.completed);
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'remaining' && isDone) return false;
      if (channelFilter !== 'All' && l.channel !== channelFilter) return false;
      if (search && !l.shortTitle?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [lectures, statusFilter, channelFilter, search]);

  const grouped = useMemo(() => {
    const months = {};
    filtered.forEach((lec) => {
      const m = lec.month || 'Module 1';
      const w = lec.week || 'Week 1';
      if (!months[m]) months[m] = {};
      if (!months[m][w]) months[m][w] = [];
      months[m][w].push(lec);
    });
    return months;
  }, [filtered]);

  const completedCount = lectures.filter((l) => l.progress?.completed).length;
  const overallPct = lectures.length > 0 ? Math.round((completedCount / lectures.length) * 100) : 0;

  const openDrawer = (lec) => {
    setActiveLecture(lec);
    setNoteText(lec.progress?.note || '');
    setBookPage(lec.progress?.bookPage || '');
  };

  const saveNote = () => {
    if (!activeLecture) return;
    progressMutation.mutate(
      {
        courseId: course.id,
        lectureId: activeLecture.id,
        note: noteText,
        bookPage,
      },
      {
        onSuccess: () => {
          addToast('Notes saved');
          setActiveLecture(null);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!course) return <p className="text-sm text-[#6B7280]">Course not found.</p>;

  const activeIndex = activeLecture ? lectures.findIndex((l) => l.id === activeLecture.id) : -1;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#14142B]">{course.title}</h1>
          </div>
          <div className="text-right">
            <p className="tabular-nums text-2xl font-bold text-[#2F6BFF]">{overallPct}%</p>
            <p className="tabular-nums text-xs text-[#6B7280]">
              {completedCount} / {lectures.length} completed
            </p>
            <button
              type="button"
              disabled={leaveMutation.isPending}
              onClick={() => leaveMutation.mutate(course.id)}
              className="mt-2 cursor-pointer text-xs font-semibold text-[#DC2626] hover:underline"
            >
              {leaveMutation.isPending ? 'Leaving...' : 'Leave Course'}
            </button>
          </div>
        </div>
        <ProgressBar value={overallPct} className="mt-4" />
      </Card>

      {/* Controls */}
      <div className="grid gap-3 rounded-[16px] border border-[#E5E7EB] bg-white p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6B7280]" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search lectures"
            placeholder="Search lectures..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-[10px] border border-[#E5E7EB] py-2 pl-9 pr-3 text-sm focus:border-[#2F6BFF] focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="cursor-pointer rounded-[10px] border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Lectures</option>
          <option value="remaining">Remaining</option>
          <option value="completed">Completed</option>
        </select>
        <select
          aria-label="Filter by channel"
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="cursor-pointer rounded-[10px] border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
        >
          {channels.map((ch) => (
            <option key={ch} value={ch}>
              {ch === 'All' ? 'All Channels' : ch}
            </option>
          ))}
        </select>
      </div>

      {/* Month Steps */}
      <div className="space-y-4">
        {Object.entries(grouped).map(([month, weeks]) => {
          const singleMonth = Object.keys(grouped).length === 1;
          const isOpen = singleMonth || openMonths[month] !== false;
          const monthLectures = Object.values(weeks).flat();
          const monthDone = monthLectures.filter((l) => l.progress?.completed).length;
          const monthPct =
            monthLectures.length > 0 ? Math.round((monthDone / monthLectures.length) * 100) : 0;

          return (
            <Card key={month} padding="p-0" className="overflow-hidden">
              {!singleMonth && (
                <button
                  type="button"
                  onClick={() => setOpenMonths((p) => ({ ...p, [month]: !isOpen }))}
                  className="flex w-full cursor-pointer items-center justify-between bg-white px-5 py-4 text-left hover:bg-[#F7F8FA]"
                >
                <div className="flex items-center gap-3">
                  {isOpen ? (
                    <ChevronDown className="h-5 w-5 text-[#2F6BFF]" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-[#6B7280]" />
                  )}
                  <span className="text-base font-bold text-[#14142B]">{month}</span>
                </div>
                <span className="tabular-nums text-xs font-semibold text-[#6B7280]">
                  {monthDone}/{monthLectures.length} ({monthPct}%)
                </span>
              </button>
              )}

              {isOpen && (
                <div className="border-t border-[#E5E7EB] bg-[#F7F8FA]/50 p-4 space-y-4">
                  {Object.entries(weeks).map(([week, items]) => (
                    <div key={week} className="rounded-[12px] border border-[#E5E7EB] bg-white overflow-hidden">
                      <div className="border-b border-[#E5E7EB] bg-[#F7F8FA] px-4 py-2.5 text-xs font-bold text-[#2F6BFF]">
                        {week}
                      </div>
                      <ul className="divide-y divide-[#E5E7EB]">
                        {items.map((lec) => {
                          const done = Boolean(lec.progress?.completed);
                          const bookmarked = Boolean(lec.progress?.bookmarked);
                          return (
                            <li
                              key={lec.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-[#F7F8FA]/60"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <input
                                  type="checkbox"
                                  checked={done}
                                  aria-label={`Mark ${lec.shortTitle} complete`}
                                  onChange={(e) =>
                                    progressMutation.mutate({
                                      courseId: course.id,
                                      lectureId: lec.id,
                                      completed: e.target.checked,
                                    })
                                  }
                                  className="h-4 w-4 cursor-pointer rounded border-[#E5E7EB] text-[#2F6BFF]"
                                />
                                <span
                                  className={`text-sm font-medium truncate ${
                                    done ? 'line-through text-[#6B7280]' : 'text-[#14142B]'
                                  }`}
                                >
                                  {lec.order}. {lec.shortTitle}
                                </span>
                                <Badge variant="neutral" className="hidden sm:inline-flex">
                                  {lec.channel}
                                </Badge>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="Bookmark lecture"
                                  onClick={() =>
                                    progressMutation.mutate({
                                      courseId: course.id,
                                      lectureId: lec.id,
                                      bookmarked: !bookmarked,
                                    })
                                  }
                                  className={`cursor-pointer rounded-lg p-1.5 ${
                                    bookmarked ? 'text-[#FF7A1A]' : 'text-[#6B7280] hover:text-[#14142B]'
                                  }`}
                                >
                                  <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Open notes"
                                  onClick={() => openDrawer(lec)}
                                  className="cursor-pointer rounded-lg p-1.5 text-[#6B7280] hover:text-[#2F6BFF]"
                                >
                                  <FileText className="h-4 w-4" />
                                </button>
                                <LinkButtons item={lec} />
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Notes & Book Page Modal */}
      <Modal
        open={Boolean(activeLecture)}
        onClose={() => setActiveLecture(null)}
        title={activeLecture ? `${activeLecture.order}. ${activeLecture.shortTitle}` : 'Notes'}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="book-page" className="mb-1 block text-xs font-semibold text-[#14142B]">
              Book page no.
            </label>
            <input
              id="book-page"
              type="text"
              placeholder="e.g. p. 42"
              value={bookPage}
              onChange={(e) => setBookPage(e.target.value)}
              className="w-full rounded-[10px] border border-[#E5E7EB] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="personal-note" className="mb-1 block text-xs font-semibold text-[#14142B]">
              Personal notes
            </label>
            <textarea
              id="personal-note"
              rows={5}
              placeholder="Key takeaways, timestamps, or formulas..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full rounded-[10px] border border-[#E5E7EB] p-3 text-sm"
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={activeIndex <= 0}
                onClick={() => openDrawer(lectures[activeIndex - 1])}
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={activeIndex >= lectures.length - 1}
                onClick={() => openDrawer(lectures[activeIndex + 1])}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={saveNote} disabled={progressMutation.isPending}>
              Save Notes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
