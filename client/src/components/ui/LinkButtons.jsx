import { Play, Code2, ExternalLink } from 'lucide-react';

function classifyHref(url) {
  if (!url) return 'unknown';
  const lower = String(url).toLowerCase();
  if (
    lower.includes('youtube.com') ||
    lower.includes('youtu.be') ||
    lower.includes('youtube-nocookie.com') ||
    lower.includes('vimeo.com')
  ) {
    return 'watch';
  }
  if (
    lower.includes('geeksforgeeks.org/problems') ||
    lower.includes('leetcode.com/problems') ||
    lower.includes('hackerrank.com/challenges') ||
    lower.includes('codechef.com/problems') ||
    lower.includes('codeforces.com/problemset') ||
    lower.includes('codingninjas.com') ||
    lower.includes('takeuforward.org')
  ) {
    return 'solve';
  }
  return 'unknown';
}

export function LinkButtons({ item, showPlatform = false }) {
  if (!item) return null;

  const rawVideo = item.videoUrl || (classifyHref(item.url) === 'watch' ? item.url : '');
  const rawSolve =
    item.solveUrl ||
    item.solve_url ||
    item.problem_link ||
    item.leetcode ||
    item.practice_link ||
    item.gfg ||
    (classifyHref(item.url) === 'solve' ? item.url : '');
  const rawResource =
    item.resourceUrl ||
    (!rawVideo && !rawSolve && item.url ? item.url : '');

  const platform = item.solvePlatform || item.platform || '';
  const solveLabel = showPlatform
    ? platform === 'GeeksforGeeks'
      ? 'Solve on GFG'
      : platform
        ? `Solve on ${platform}`
        : 'Solve'
    : 'Solve';

  return (
    <div className="inline-flex items-center gap-2">
      {rawVideo && (
        <a
          href={rawVideo}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-[8px] bg-[#2F6BFF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E56E6]"
        >
          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          Watch
        </a>
      )}
      {rawSolve && (
        <a
          href={rawSolve}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-[8px] bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15803D]"
        >
          <Code2 className="h-3 w-3" aria-hidden="true" />
          {solveLabel}
        </a>
      )}
      {!rawVideo && !rawSolve && rawResource && (
        <a
          href={rawResource}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-[8px] bg-[#4B5563] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#374151]"
        >
          Open
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
