import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Skeleton } from '../../components/ui/Skeleton';

export default function StatsPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['my-stats'],
    queryFn: async () => (await api.get('/student/stats')).data,
  });

  const { data: enrollments } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: async () => (await api.get('/student/enrollments')).data.enrollments || [],
  });

  if (isLoading) return <Skeleton className="h-64 w-full max-w-4xl mx-auto" />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-[#14142B]">Learning Stats</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold text-[#6B7280]">Enrolled Courses</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#14142B]">
            {stats?.totalCourses || 0}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold text-[#6B7280]">Lectures Completed</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#2F6BFF]">
            {stats?.totalCompleted || 0}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold text-[#6B7280]">Current Streak</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#FF7A1A]">
            {stats?.streakDays || 0} days
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-bold text-[#14142B]">Per-Course Progress</h2>
        <div className="mt-4 space-y-4">
          {(enrollments || []).map((enr) => {
            const total = enr.course?.totalLectures || 0;
            const done = enr.completedCount || 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <div key={enr.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-[#14142B]">{enr.course?.title}</span>
                  <span className="tabular-nums text-[#6B7280]">
                    {done}/{total} ({pct}%)
                  </span>
                </div>
                <ProgressBar value={pct} />
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
