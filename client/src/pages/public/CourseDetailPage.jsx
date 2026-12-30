import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CheckCircle2, Layers } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { CourseDescriptionMarkdown } from '../../components/ui/CourseDescriptionMarkdown';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { formatCourseCount, formatCourseTitle } from '../../lib/courseDisplay';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [enrolling, setEnrolling] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['course-detail', slug],
    queryFn: async () => {
      const res = await api.get(`/courses/${slug}`);
      return res.data;
    },
  });

  const grouped = useMemo(() => {
    const lectures = data?.lectures || [];
    const months = {};
    lectures.forEach((lec) => {
      const m = lec.month || 'Module 1';
      const w = lec.week || 'Week 1';
      if (!months[m]) months[m] = {};
      if (!months[m][w]) months[m][w] = [];
      months[m][w].push(lec);
    });
    return months;
  }, [data]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setEnrolling(true);
    try {
      await api.post('/student/enroll', { courseId: data.course.id });
      addToast('Enrolled for free! Opening roadmap...');
      navigate(`/app/courses/${slug}`);
    } catch {
      addToast('Could not enroll. Please try again.', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 space-y-6">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data?.course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#14142B]">Course not found</h1>
      </div>
    );
  }

  const { course, lectures } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Card padding="py-6 sm:py-8">
        <div className="grid lg:grid-cols-12 lg:divide-x lg:divide-[#E5E7EB]">
          {/* Left Column: Banner + Course Description */}
          <div className="px-6 sm:px-8 lg:col-span-7">
            <div className="flow-root">
              {(course.bannerUrl || course.thumbnail) && (
                <div className="mx-auto mb-5 w-full max-w-[240px] aspect-[8/13] overflow-hidden squircle-lg bg-[#EEF2F7] sm:float-left sm:mr-6 sm:mb-4 sm:w-60">
                  <img
                    src={course.bannerUrl || course.thumbnail}
                    alt={`${course.title} course banner`}
                    loading="eager"
                    className="block h-full w-full object-cover"
                  />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">100% Free</Badge>
                  <Badge variant="neutral">{course.level}</Badge>
                </div>
                <h1 className="mt-4 text-2xl font-bold text-[#14142B] sm:text-3xl">{formatCourseTitle(course.title)}</h1>
                <div className="mt-4">
                  <div className={descExpanded ? '' : 'line-clamp-5'}>
                    <CourseDescriptionMarkdown content={course.descriptionMarkdown || course.description} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setDescExpanded((p) => !p)}
                    className="mt-2 cursor-pointer text-xs font-semibold text-[#2F6BFF] hover:underline"
                  >
                    {descExpanded ? 'Show less' : 'Show more'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Enroll + Week 1 Preview */}
          <div className="px-6 sm:px-8 lg:col-span-5 lg:sticky lg:top-20 lg:self-start">
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#6B7280]">
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-[#2F6BFF]" aria-hidden="true" />
                {formatCourseCount({ ...course, totalLectures: lectures.length })}
              </span>
              <span className="flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-[#FF7A1A]" aria-hidden="true" />
                {Object.keys(grouped).length} {Object.keys(grouped).length === 1 ? 'month' : 'months'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Full free access
              </span>
            </div>

            <div className="mt-5">
              <Button variant="orange" size="lg" className="w-full" onClick={handleEnroll} disabled={enrolling}>
                {enrolling ? 'Enrolling...' : 'Enroll Free'}
              </Button>
            </div>

            {/* Partitioned Curriculum Preview (Week 1 only) */}
            {Object.entries(grouped).length > 0 && (() => {
              const [firstMonth, weeks] = Object.entries(grouped)[0];
              const [firstWeek, firstItems] = Object.entries(weeks)[0] || [];
              if (!firstWeek) return null;
              return (
                <div className="mt-6 border-t border-[#E5E7EB] pt-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#14142B]">Curriculum Preview</h2>
                    <span className="text-xs font-medium text-[#6B7280]">{firstMonth}</span>
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#2F6BFF]">{firstWeek}</p>
                  <ul className="mt-2 space-y-1.5">
                    {firstItems.map((lec) => (
                      <li
                        key={lec.id}
                        className="flex items-center justify-between gap-2 text-xs text-[#4B5563]"
                      >
                        <span className="truncate">
                          {lec.order}. {lec.shortTitle}
                        </span>
                        <span className="shrink-0 text-[11px] text-[#6B7280]">{lec.channel}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="mt-4 w-full cursor-pointer squircle-sm border border-[#E5E7EB] bg-[#F7F8FA] py-2 text-xs font-semibold text-[#2F6BFF] transition-colors hover:border-[#2F6BFF] hover:bg-[#2F6BFF]/5"
                  >
                    {enrolling ? 'Enrolling...' : 'Show more — Enroll Free to view full roadmap'}
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      </Card>
    </div>
  );
}
