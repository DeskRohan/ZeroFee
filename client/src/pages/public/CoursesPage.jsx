import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, BookOpen } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton, CourseCardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatCourseCount, formatCourseTitle } from '../../lib/courseDisplay';

const CATEGORIES = ['All', 'DSA', 'Development', 'Core CS', 'System Design', 'DevOps'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Beginner to Pro'];

export default function CoursesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [level, setLevel] = useState('All');
  const [sort, setSort] = useState('newest');

  const { data, isLoading } = useQuery({
    queryKey: ['courses', search, category, level, sort],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      if (level !== 'All') params.set('level', level);
      params.set('sort', sort);
      const res = await api.get(`/courses?${params.toString()}`);
      return res.data.courses || [];
    },
  });

  const courses = [...(data || [])].sort((a, b) =>
    (a.title || '').localeCompare(b.title || '')
  );

  const { data: enrollmentsData } = useQuery({
    queryKey: ['enrollments'],
    enabled: Boolean(user),
    queryFn: async () => (await api.get('/student/enrollments')).data.enrollments || [],
  });
  const enrolledIds = new Set((enrollmentsData || []).map((e) => e.courseId));

  const handleCategory = (cat) => {
    setCategory(cat);
    if (cat === 'All') searchParams.delete('category');
    else searchParams.set('category', cat);
    setSearchParams(searchParams);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#14142B]">All Courses</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Every course is 100% free — no locked modules, no subscriptions.
        </p>
      </div>

      {/* Search */}
      <div className="mb-8 squircle-lg border border-[#E5E7EB] bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6B7280]" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search courses"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full squircle-sm border border-[#E5E7EB] bg-white py-2 pl-9 pr-3 text-sm text-[#14142B] focus:border-[#2F6BFF] focus:outline-none"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <CourseCardSkeleton key={n} />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses match your filters"
          description="Try clearing your search or selecting a different category."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                handleCategory('All');
                setLevel('All');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {courses.map((course) => {
            const banner = course.bannerUrl || course.thumbnail;
            return (
              <Card
                key={course.id}
                padding="p-3"
                className="flex flex-col justify-between hover:-translate-y-[2px] hover:shadow-md"
              >
                <div>
                  <div className="mb-3 aspect-[8/13] w-full overflow-hidden rounded-[20px] [corner-shape:squircle] bg-[#EEF2F7]">
                    {banner ? (
                      <img
                        src={banner}
                        alt={`${course.title} course banner`}
                        loading="lazy"
                        className="block h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#6B7280]">
                        No Banner
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-semibold text-[#6B7280]">
                      {formatCourseCount(course)}
                    </span>
                    <Badge variant="success">FREE</Badge>
                  </div>
                  <h2 className="mt-2 line-clamp-2 text-base font-bold text-[#14142B]">
                    {formatCourseTitle(course.title)}
                  </h2>
                </div>
                <div className="mt-4 pt-2">
                  <Link
                    to={
                      enrolledIds.has(course.id)
                        ? `/app/courses/${course.slug || course.id}`
                        : `/courses/${course.slug || course.id}`
                    }
                    className="block"
                  >
                    <Button size="sm" className="w-full">
                      {enrolledIds.has(course.id) ? 'Open Track' : 'Open'}
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
