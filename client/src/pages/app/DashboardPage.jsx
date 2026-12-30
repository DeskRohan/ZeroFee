import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Flame, BookOpen, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export default function DashboardPage() {
  const { profile } = useAuth();

  const { data: enrollData, isLoading: loadingEnroll } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: async () => (await api.get('/student/enrollments')).data.enrollments || [],
  });

  const { data: statsData } = useQuery({
    queryKey: ['my-stats'],
    queryFn: async () => (await api.get('/student/stats')).data,
  });

  const { data: revData } = useQuery({
    queryKey: ['my-revision'],
    queryFn: async () => (await api.get('/student/revision')).data.items || [],
  });

  const enrollments = enrollData || [];
  const totalLectures = enrollments.reduce((s, e) => s + (e.course?.totalLectures || 0), 0);
  const totalCompleted = enrollments.reduce((s, e) => s + (e.completedCount || 0), 0);
  const overallPct = totalLectures > 0 ? (totalCompleted / totalLectures) * 100 : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14142B]">
            Welcome back, {profile?.name || 'Learner'}
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Keep your momentum going — every lecture is 100% free.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center squircle-md bg-[#2F6BFF]/10 text-[#2F6BFF]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B7280]">Enrolled Courses</p>
            <p className="tabular-nums text-2xl font-bold text-[#14142B]">
              {enrollments.length}
            </p>
            <p className="text-xs text-[#6B7280]">active roadmaps</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center squircle-md bg-[#FF7A1A]/10 text-[#FF7A1A]">
            <Flame className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B7280]">Active Streak</p>
            <p className="tabular-nums text-xl font-bold text-[#14142B]">
              {statsData?.streakDays || 0} days
            </p>
            <p className="text-xs text-[#6B7280]">Weekly target: 5 lectures</p>
          </div>
        </Card>
      </div>

      {/* AI Mock Interview Teaser */}
      <Card className="flex flex-wrap items-center justify-between gap-4 border-[#2F6BFF]/20 bg-[#2F6BFF]/[0.03]">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center squircle-md bg-[#2F6BFF]/10 text-[#2F6BFF]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[#14142B]">AI-Based Mock Interview</h2>
              <span className="rounded-[10px] [corner-shape:squircle] bg-[#2F6BFF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#2F6BFF]">
                Coming Soon
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#4B5563]">
              Practice technical &amp; HR interviews with instant AI feedback — 100% free.
            </p>
          </div>
        </div>
      </Card>

      {/* Enrolled Courses */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-[#14142B]">My Enrolled Courses</h2>
        {loadingEnroll ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : enrollments.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="You haven't enrolled in any course yet"
            description="Pick any roadmap from the catalog and start learning for free."
            action={
              <Link to="/courses">
                <Button variant="orange">Explore Courses</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {enrollments.map((enr) => {
              const total = enr.course?.totalLectures || 0;
              const done = enr.completedCount || 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <Card key={enr.id} className="flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#14142B]">{enr.course?.title}</h3>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      {done} of {total} lectures ({pct}%)
                    </p>
                    <ProgressBar value={pct} className="mt-3" />
                  </div>
                  <div className="mt-5 flex justify-end">
                    <Link to={`/app/courses/${enr.course?.slug}`}>
                      <Button size="sm">Continue Learning</Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
