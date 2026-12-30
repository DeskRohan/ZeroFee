import crypto from 'crypto';
import { parse } from 'csv-parse/sync';

export const LESSON_ALIASES = {
  title: ['title', 'short_title', 'lecture_title', 'lesson_title', 'name', 'topic_name'],
  videoUrl: ['url', 'video_url', 'youtube_url', 'youtube_link', 'video_link', 'link'],
  solveUrl: ['solve_url', 'problem_url', 'gfg_url', 'practice_url'],
  channel: ['channel', 'channel_name', 'creator', 'instructor', 'teacher'],
  sectionOrder: ['section_order', 'module_order', 'week', 'module', 'section'],
  sectionTitle: ['section_title', 'module_title', 'week_title', 'section_name'],
  lessonOrder: ['lesson_order', 'order', 'lecture_order', 'sr_no', 'sno', 'index'],
  notes: ['notes', 'note', 'description', 'remarks'],
  durationMinutes: ['duration_minutes', 'duration', 'length_minutes'],
  month: ['month'],
};

export const DSA_ALIASES = {
  id: ['id', 'question_id'],
  topicOrder: ['topic_order'],
  topic: ['topic', 'category', 'section'],
  subtopic: ['subtopic', 'sub_topic'],
  orderInTopic: ['order_in_topic'],
  title: ['title', 'question', 'question_title', 'problem', 'problem_title', 'name'],
  difficulty: ['difficulty', 'level'],
  companies: ['companies', 'company', 'asked_in', 'company_names'],
  companyCount: ['company_count'],
  solveUrl: ['solve_url', 'url', 'link', 'problem_url', 'gfg_url', 'practice_url'],
  videoUrl: ['video_url', 'youtube_url', 'youtube_link', 'video_link'],
  platform: ['platform'],
  isFree: ['is_free'],
};

export const LESSON_REQUIRED = ['title'];
export const DSA_REQUIRED = ['title', 'topic'];

export function normalizeHeader(header) {
  return String(header || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

export function hashString(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex').slice(0, 16);
}

export function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const u = new URL(value.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function classifyUrl(url) {
  if (!isValidHttpUrl(url)) return { kind: 'invalid', platform: null };
  const lower = url.trim().toLowerCase();
  if (
    lower.includes('youtube.com') ||
    lower.includes('youtu.be') ||
    lower.includes('youtube-nocookie.com') ||
    lower.includes('vimeo.com')
  ) {
    return { kind: 'watch', platform: 'YouTube' };
  }
  if (lower.includes('geeksforgeeks.org/problems')) return { kind: 'solve', platform: 'GeeksforGeeks' };
  if (lower.includes('leetcode.com/problems')) return { kind: 'solve', platform: 'LeetCode' };
  if (lower.includes('hackerrank.com/challenges')) return { kind: 'solve', platform: 'HackerRank' };
  if (lower.includes('codechef.com/problems')) return { kind: 'solve', platform: 'CodeChef' };
  if (lower.includes('codeforces.com/problemset')) return { kind: 'solve', platform: 'Codeforces' };
  if (lower.includes('codingninjas.com')) return { kind: 'solve', platform: 'Coding Ninjas' };
  if (lower.includes('takeuforward.org')) return { kind: 'solve', platform: 'TakeUForward' };
  return { kind: 'unknown', platform: null };
}

export function extractYouTubeVideoId(url) {
  if (!isValidHttpUrl(url)) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      return u.pathname.split('/').filter(Boolean)[0] || null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') return u.searchParams.get('v') || null;
      if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2] || null;
      if (u.pathname.startsWith('/embed/')) return u.pathname.split('/')[2] || null;
    }
    return null;
  } catch {
    return null;
  }
}

export function detectFileType(records, detectedColumns) {
  const normCols = detectedColumns.map(normalizeHeader);
  let lessonScore = 0;
  let dsaScore = 0;

  const lessonSignals = ['channel', 'month', 'week', 'short_title', 'lecture', 'video', 'youtube'];
  const dsaSignals = ['difficulty', 'companies', 'topic', 'subtopic', 'solve', 'problem', 'gfg'];

  normCols.forEach((c) => {
    if (lessonSignals.some((s) => c.includes(s))) lessonScore += 1;
    if (dsaSignals.some((s) => c.includes(s))) dsaScore += 1;
  });

  let watchCount = 0;
  let solveCount = 0;
  let bothCount = 0;

  records.forEach((row) => {
    let hasWatch = false;
    let hasSolve = false;
    Object.values(row).forEach((val) => {
      if (typeof val === 'string' && val.startsWith('http')) {
        const { kind } = classifyUrl(val);
        if (kind === 'watch') hasWatch = true;
        if (kind === 'solve') hasSolve = true;
      }
    });
    if (hasWatch && hasSolve) bothCount += 1;
    else if (hasWatch) watchCount += 1;
    else if (hasSolve) solveCount += 1;
  });

  let detectedType = 'lessons';
  if ((watchCount > 0 || bothCount > 0) && solveCount > 0) {
    detectedType = 'mixed';
  } else if (solveCount > watchCount || (solveCount === 0 && watchCount === 0 && dsaScore > lessonScore)) {
    detectedType = 'dsa';
  } else {
    detectedType = 'lessons';
  }

  return {
    detectedType,
    linkCounts: { watch: watchCount, solve: solveCount, both: bothCount },
  };
}

export function detectMapping(detectedColumns, importType) {
  const aliases = importType === 'dsa' ? DSA_ALIASES : LESSON_ALIASES;
  const suggestedMapping = {};
  const usedTargets = new Set();

  for (const col of detectedColumns) {
    const norm = normalizeHeader(col);
    let matched = 'ignore';
    for (const [target, aliasList] of Object.entries(aliases)) {
      if (!usedTargets.has(target) && aliasList.includes(norm)) {
        matched = target;
        usedTargets.add(target);
        break;
      }
    }
    suggestedMapping[col] = matched;
  }

  return suggestedMapping;
}

export function parseCsvBuffer(bufferOrText) {
  const text = Buffer.isBuffer(bufferOrText) ? bufferOrText.toString('utf8') : String(bufferOrText);
  const records = parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
    relax_column_count: true,
  });
  const detectedColumns = records.length > 0 ? Object.keys(records[0]) : [];
  return { records, detectedColumns };
}

function invertMapping(mapping) {
  const fieldToCol = {};
  for (const [col, target] of Object.entries(mapping || {})) {
    if (target && target !== 'ignore' && !fieldToCol[target]) {
      fieldToCol[target] = col;
    }
  }
  return fieldToCol;
}

export function normalizeAndValidateRows({ records, detectedColumns, mapping, importType, courseId }) {
  const fieldToCol = invertMapping(mapping);
  const ignoredColumns = detectedColumns.filter((c) => !mapping[c] || mapping[c] === 'ignore');

  const errors = [];
  const hasAnyLinkCol = Boolean(fieldToCol.videoUrl || fieldToCol.solveUrl);
  if (!fieldToCol.title) {
    errors.push({ row: 0, reason: 'Map a column to title' });
  }
  if (!hasAnyLinkCol) {
    errors.push({ row: 0, reason: 'Map a column to videoUrl or solveUrl' });
  }
  if (importType === 'dsa' && !fieldToCol.topic) {
    errors.push({ row: 0, reason: 'Map a column to topic' });
  }
  if (errors.length > 0) {
    return {
      ignoredColumns,
      validRows: [],
      errors,
      totalRows: records.length,
    };
  }

  const validRows = [];
  const topicOrderMap = new Map();
  const topicCountMap = new Map();

  records.forEach((raw, index) => {
    const rowNum = index + 2;
    const get = (field) => {
      const col = fieldToCol[field];
      return col ? String(raw[col] ?? '').trim() : '';
    };

    const title = get('title');
    if (!title) {
      errors.push({ row: rowNum, reason: `Row ${rowNum}: missing title` });
      return;
    }

    // Domain-based link detection across mapped link columns
    let watchUrl = null;
    let solveUrl = null;
    let solvePlatform = null;
    let resourceUrl = null;

    const candidateUrls = [get('videoUrl'), get('solveUrl')].filter(Boolean);
    for (const u of candidateUrls) {
      if (!isValidHttpUrl(u)) {
        errors.push({ row: rowNum, reason: `Row ${rowNum}: invalid URL (${u})` });
        return;
      }
      const { kind, platform } = classifyUrl(u);
      if (kind === 'watch' && !watchUrl) watchUrl = u;
      else if (kind === 'solve' && !solveUrl) {
        solveUrl = u;
        solvePlatform = platform;
      } else if (kind === 'unknown' && !resourceUrl) {
        resourceUrl = u;
      }
    }

    if (!watchUrl && !solveUrl && !resourceUrl) {
      errors.push({ row: rowNum, reason: `Row ${rowNum}: missing watch or solve URL` });
      return;
    }

    if (resourceUrl && !watchUrl && !solveUrl) {
      errors.push({
        row: rowNum,
        reason: `Row ${rowNum}: warning - unknown link domain (${resourceUrl})`,
        warning: true,
      });
    }

    const linkType = watchUrl && solveUrl ? 'both' : watchUrl ? 'watch' : solveUrl ? 'solve' : 'resource';
    const routeToDsa = importType === 'dsa' || (importType === 'mixed' && linkType === 'solve');

    if (routeToDsa) {
      const topic = get('topic') || 'General';
      if (!topicOrderMap.has(topic)) topicOrderMap.set(topic, topicOrderMap.size + 1);
      const rawTopicOrder = Number(get('topicOrder'));
      const topicOrder =
        Number.isFinite(rawTopicOrder) && rawTopicOrder > 0 ? rawTopicOrder : topicOrderMap.get(topic);

      const nextInTopic = (topicCountMap.get(topic) || 0) + 1;
      topicCountMap.set(topic, nextInTopic);
      const rawOrderInTopic = Number(get('orderInTopic'));
      const orderInTopic =
        Number.isFinite(rawOrderInTopic) && rawOrderInTopic > 0 ? rawOrderInTopic : nextInTopic;

      const rawDiff = get('difficulty').toLowerCase();
      const difficulty = rawDiff === 'easy' ? 'Easy' : rawDiff === 'hard' ? 'Hard' : 'Medium';

      const rawCompanies = get('companies');
      const companies = rawCompanies
        ? [...new Set(rawCompanies.split(/[;|,]/).map((c) => c.trim()).filter(Boolean))]
        : [];
      const rawCompanyCount = Number(get('companyCount'));
      const companyCount =
        Number.isFinite(rawCompanyCount) && rawCompanyCount >= 0 ? rawCompanyCount : companies.length;

      const finalSolveUrl = solveUrl || resourceUrl || watchUrl;
      const csvId = get('id');
      const docId = csvId || hashString(finalSolveUrl);

      validRows.push({
        targetCollection: 'dsaQuestions',
        docId,
        data: {
          title,
          topic,
          topicOrder,
          subtopic: get('subtopic') || '',
          orderInTopic,
          difficulty,
          companies,
          companyCount,
          solveUrl: finalSolveUrl,
          platform: get('platform') || solvePlatform || 'Practice',
          linkType,
          isFree: true,
        },
      });
    } else {
      const finalVideoUrl = watchUrl || resourceUrl || '';
      const videoId = finalVideoUrl ? extractYouTubeVideoId(finalVideoUrl) : null;

      const monthVal = get('month');
      const rawSectionOrder = get('sectionOrder');
      let sectionTitle = get('sectionTitle');
      let sectionOrder = Number(rawSectionOrder);

      if (monthVal && rawSectionOrder && !sectionTitle) {
        sectionTitle = `Month ${monthVal} - Week ${rawSectionOrder}`;
        sectionOrder = Number(rawSectionOrder) || 1;
      } else {
        if (!sectionTitle) sectionTitle = 'General';
        if (!Number.isFinite(sectionOrder) || sectionOrder <= 0) sectionOrder = 1;
      }

      const rawLessonOrder = Number(get('lessonOrder'));
      const lessonOrder = Number.isFinite(rawLessonOrder) && rawLessonOrder > 0 ? rawLessonOrder : index + 1;
      const rawDuration = Number(get('durationMinutes'));
      const durationMinutes = Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : null;

      const keySource = videoId || finalVideoUrl || solveUrl || resourceUrl;
      const docId = `${courseId}_${videoId || hashString(keySource)}`;

      validRows.push({
        targetCollection: 'lectures',
        docId,
        data: {
          courseId: courseId || '',
          sectionOrder,
          sectionTitle,
          lessonOrder,
          order: lessonOrder,
          month: monthVal ? `Month ${monthVal}` : `Month ${sectionOrder}`,
          week: rawSectionOrder ? `Week ${rawSectionOrder}` : 'Week 1',
          moduleId: monthVal ? `Month ${monthVal}` : sectionTitle,
          weekId: rawSectionOrder ? `Week ${rawSectionOrder}` : sectionTitle,
          title,
          shortTitle: title,
          channel: get('channel') || 'Unknown',
          videoUrl: finalVideoUrl,
          url: finalVideoUrl,
          videoId,
          solveUrl: solveUrl || null,
          solvePlatform: solvePlatform || null,
          resourceUrl: resourceUrl || null,
          linkType,
          durationMinutes,
          notes: get('notes') || '',
          isFree: true,
        },
      });
    }
  });

  return {
    ignoredColumns,
    validRows,
    errors,
    totalRows: records.length,
  };
}
