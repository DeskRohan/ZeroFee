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
          aria-label="Watch lecture"
          className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] [corner-shape:squircle] bg-[#2F6BFF] text-xs font-semibold text-white hover:bg-[#1E56E6] md:h-auto md:w-auto md:gap-1 md:px-3 md:py-1.5"
        >
          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          <span className="hidden md:inline">Watch</span>
        </a>
      )}
      {rawSolve && (
        <a
          href={rawSolve}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={solveLabel}
          className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] [corner-shape:squircle] bg-[#16A34A] text-xs font-semibold text-white hover:bg-[#15803D] md:h-auto md:w-auto md:gap-1 md:px-3 md:py-1.5"
        >
          <Code2 className="h-3 w-3" aria-hidden="true" />
          <span className="hidden md:inline">{solveLabel}</span>
        </a>
      )}
      {!rawVideo && !rawSolve && rawResource && (
        <a
          href={rawResource}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open resource"
          className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] [corner-shape:squircle] bg-[#4B5563] text-xs font-semibold text-white hover:bg-[#374151] md:h-auto md:w-auto md:gap-1 md:px-3 md:py-1.5"
        >
          <span className="hidden md:inline">Open</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
