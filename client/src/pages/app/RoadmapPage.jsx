import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  Check,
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
import { formatCourseTitle } from '../../lib/courseDisplay';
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
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ['roadmap', slug] });
      const prev = queryClient.getQueryData(['roadmap', slug]);
      queryClient.setQueryData(['roadmap', slug], (old) => {
        if (!old?.lectures) return old;
        return {
          ...old,
          lectures: old.lectures.map((lec) =>
            lec.id === payload.lectureId
              ? {
                  ...lec,
                  progress: {
                    ...(lec.progress || {}),
                    ...(payload.completed !== undefined ? { completed: payload.completed } : {}),
                    ...(payload.bookmarked !== undefined ? { bookmarked: payload.bookmarked } : {}),
                    ...(payload.note !== undefined ? { note: payload.note } : {}),
                  },
                }
              : lec
          ),
        };
      });
      return { prev };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', slug] });
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['my-stats'] });
      queryClient.invalidateQueries({ queryKey: ['my-revision'] });
      queryClient.invalidateQueries({ queryKey: ['my-bookmarks'] });
    },
    onError: (_err, _payload, context) => {
      if (context?.prev) {
        queryClient.setQueryData(['roadmap', slug], context.prev);
      }
      addToast('Failed to save progress', 'error');
    },
  });

  const lectures = data?.lectures || [];
  const course = data?.course;

  const channels = useMemo(() => {
    const set = new Set(lectures.map((l) => l.channel).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [lectures]);

  const whatYouWillLearn = useMemo(() => {
    const md = course?.descriptionMarkdown || course?.description || '';
    const match = md.match(/###\s*What you will learn\s*\n([\s\S]*?)(?:\n###|\n>|$)/i);
    if (!match) return [];
    return match[1]
      .split('\n')
      .map((line) => line.replace(/^\s*[-*]\s*/, '').trim())
      .filter(Boolean);
  }, [course]);

  const creditsText = useMemo(() => {
    const md = course?.descriptionMarkdown || course?.description || '';
    const lines = md
      .split('\n')
      .filter((line) => line.trim().startsWith('>'))
      .map((line) => line.replace(/^\s*>\s?/, '').replace(/\*\*/g, '').trim())
      .filter(Boolean);
    return lines.join(' ');
  }, [course]);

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
      <Card className="p-0 overflow-hidden">
        <div className="lg:grid lg:grid-cols-12 lg:items-center lg:divide-x lg:divide-[#E5E7EB]">
          {/* Left Column: Banner (desktop only) */}
          {(course.bannerUrl || course.thumbnail) && (
            <div className="hidden p-5 lg:col-span-3 lg:block">
              <div className="aspect-[8/13] w-full overflow-hidden rounded-[16px] [corner-shape:squircle] border border-[#E5E7EB] bg-[#EEF2F7]">
                <img
                  src={course.bannerUrl || course.thumbnail}
                  alt={`${formatCourseTitle(course.title)} course banner`}
                  className="block h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Right Column: Title + Progress */}
          <div className={`p-4 sm:p-6 ${(course.bannerUrl || course.thumbnail) ? 'lg:col-span-9' : 'lg:col-span-12'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="mb-2 hidden flex-wrap items-center gap-2 sm:flex">
                  <Badge variant="success">100% Free</Badge>
                  {course.level && <Badge variant="neutral">{course.level}</Badge>}
                </div>
                <h1 className="text-lg font-bold text-[#14142B] sm:text-2xl">{formatCourseTitle(course.title)}</h1>
              </div>
              <div className="shrink-0 text-right">
                <p className="tabular-nums text-base font-bold text-[#2F6BFF] sm:text-2xl">{overallPct}%</p>
                <p className="tabular-nums text-[11px] text-[#6B7280] sm:text-xs">
                  {completedCount} / {lectures.length} <span className="hidden sm:inline">completed</span>
                </p>
                <button
                  type="button"
                  disabled={leaveMutation.isPending}
                  onClick={() => leaveMutation.mutate(course.id)}
                  className="mt-1 hidden cursor-pointer text-xs font-semibold text-[#DC2626] hover:underline sm:mt-2 sm:inline-block"
                >
                  {leaveMutation.isPending ? 'Leaving...' : 'Leave Course'}
                </button>
              </div>
            </div>
            <ProgressBar value={overallPct} className="mt-3 sm:mt-4" />
            <div className="mt-2.5 flex justify-end sm:hidden">
              <button
                type="button"
                disabled={leaveMutation.isPending}
                onClick={() => leaveMutation.mutate(course.id)}
                className="cursor-pointer text-xs font-semibold text-[#DC2626] hover:underline"
              >
                {leaveMutation.isPending ? 'Leaving...' : 'Leave Course'}
              </button>
            </div>
            <div className="mt-4 hidden flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-[#6B7280] sm:flex">
              <span>{lectures.length} items</span>
              <span>
                {Object.keys(grouped).length} {Object.keys(grouped).length === 1 ? 'month' : 'months'}
              </span>
              {channels.length > 1 && <span>{channels.length - 1} creators</span>}
            </div>
            {whatYouWillLearn.length > 0 && (
              <div className="mt-5 hidden border-t border-[#E5E7EB] pt-4 sm:block">
                <h2 className="text-sm font-semibold text-[#14142B]">What you will learn</h2>
                <ul className="mt-2.5 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                  {whatYouWillLearn.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13px] font-medium text-[#374151]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2F6BFF]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {creditsText && (
              <blockquote className="mt-3 hidden rounded-[10px] [corner-shape:squircle] border-l-2 border-[#2F6BFF] bg-[#F3F6FB] px-3 py-2 text-[11px] leading-snug text-[#4B5563] sm:block">
                {creditsText}
              </blockquote>
            )}
          </div>
        </div>
      </Card>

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
                              className="flex flex-col gap-1.5 px-3 py-2.5 hover:bg-[#F7F8FA]/60 md:flex-row md:items-center md:justify-between md:gap-3 md:px-4 md:py-3"
                            >
                              <div className="flex items-start gap-2.5 min-w-0 flex-1 md:items-center md:gap-3">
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
                                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-[5px] border-[#E5E7EB] text-[#2F6BFF] md:mt-0"
                                />
                                <span
                                  className={`min-w-0 flex-1 text-[13px] font-semibold leading-snug line-clamp-2 md:line-clamp-none md:truncate md:text-sm md:font-medium ${
                                    done ? 'line-through text-[#6B7280]' : 'text-[#14142B]'
                                  }`}
                                >
                                  {lec.order}. {lec.shortTitle}
                                  {lec.channel && (
                                    <a
                                      href={lec.videoUrl || lec.solveUrl || lec.url || '#'}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="ml-1.5 hidden text-xs font-normal text-[#6B7280] hover:text-[#2F6BFF] hover:underline md:inline"
                                    >
                                      ({lec.channel})
                                    </a>
                                  )}
                                </span>
                              </div>

                              <div className="flex items-center justify-end gap-2 pl-8 md:pl-0">
                                <div className="flex items-center gap-1 md:gap-2">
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
                                    className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] [corner-shape:squircle] border md:h-auto md:w-auto md:rounded-lg md:border-0 md:p-1.5 ${
                                      bookmarked
                                        ? 'border-[#FF7A1A]/40 bg-[#FF7A1A]/10 text-[#FF7A1A] md:bg-transparent'
                                        : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#6B7280] hover:text-[#14142B] md:bg-transparent'
                                    }`}
                                  >
                                    <Bookmark className="h-3 w-3 md:h-4 md:w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Open notes"
                                    onClick={() => openDrawer(lec)}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] [corner-shape:squircle] border border-[#E5E7EB] bg-[#F8FAFC] text-[#6B7280] hover:text-[#2F6BFF] md:h-auto md:w-auto md:rounded-lg md:border-0 md:bg-transparent md:p-1.5"
                                  >
                                    <FileText className="h-3 w-3 md:h-4 md:w-4" />
                                  </button>
                                  <LinkButtons item={lec} />
                                </div>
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
