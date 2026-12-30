import { useQuery } from '@tanstack/react-query';
import { Bookmark, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';

export default function BookmarksPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-bookmarks'],
    queryFn: async () => (await api.get('/student/bookmarks')).data.items || [],
  });

  const items = data || [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14142B]">Bookmarks</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Quick access to lectures you saved.</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarked lectures yet"
          description="Click the bookmark icon on any lecture in a course roadmap to save it here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.progressId} className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="text-sm font-bold text-[#14142B]">{item.lecture?.shortTitle}</p>
                <p className="text-xs text-[#6B7280]">
                  {item.lecture?.channel} · {item.lecture?.month}
                </p>
              </div>
              <a
                href={item.lecture?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[10px] bg-[#2F6BFF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E56E6]"
              >
                Watch <ExternalLink className="h-3 w-3" />
              </a>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
