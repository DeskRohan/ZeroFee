import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RotateCcw, ExternalLink, Check } from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

export default function RevisionPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['my-revision'],
    queryFn: async () => (await api.get('/student/revision')).data.items || [],
  });

  const markMutation = useMutation({
    mutationFn: (lectureId) => api.post(`/student/revision/${lectureId}/mark`),
    onSuccess: () => {
      addToast('Marked revised — scheduled next interval');
      queryClient.invalidateQueries({ queryKey: ['my-revision'] });
    },
  });

  const items = data || [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14142B]">Spaced Revision</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Lectures resurface at 1, 3, 7, and 30 days after completion.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={RotateCcw}
          title="No revisions due right now"
          description="Complete lectures in your roadmap and they will appear here when due."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.progressId} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="text-sm font-bold text-[#14142B]">{item.lecture?.shortTitle}</p>
                <p className="text-xs text-[#6B7280]">
                  {item.lecture?.month} · {item.lecture?.week}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={item.lecture?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-[10px] border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#14142B] hover:bg-[#F7F8FA]"
                >
                  Rewatch <ExternalLink className="h-3 w-3" />
                </a>
                <Button
                  size="sm"
                  onClick={() => markMutation.mutate(item.lectureId)}
                  disabled={markMutation.isPending}
                >
                  <Check className="h-4 w-4" /> Mark Revised
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
