export function formatCourseTitle(title = '') {
  return String(title).replace(/\s*\[ZeroFee\]\s*/gi, ' ').trim();
}

export function isDsaCourse(course) {
  if (!course) return false;
  const slug = String(course.slug || '').toLowerCase();
  const title = String(course.title || '').toLowerCase();
  return course.type === 'dsa' || slug.includes('dsa') || title.includes('dsa');
}

export function formatCourseCount(course) {
  const count = course?.totalLectures ?? 0;
  const unit = isDsaCourse(course) ? 'questions' : 'lectures';
  return `${count} ${unit}`;
}
