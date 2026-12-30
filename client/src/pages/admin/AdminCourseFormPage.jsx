import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Upload } from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { CourseDescriptionMarkdown } from '../../components/ui/CourseDescriptionMarkdown';
import { useToast } from '../../components/ui/Toast';

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvLectures(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  return lines
    .slice(1)
    .map((line, idx) => {
      const cols = parseCsvLine(line);
      const row = {};
      headers.forEach((h, i) => {
        row[h] = cols[i] ?? '';
      });
      const rawMonth = row.month || row.module || row.section || row.step || '1';
      const rawWeek = row.week || row.day || '1';
      const shortTitle =
        row.short_title ||
        row.shorttitle ||
        row.title ||
        row.topic ||
        row.problem ||
        row.name ||
        cols[0] ||
        `Lecture ${idx + 1}`;
      const url = row.url || row.link || row.video_url || row.youtube || row.problem_link || '';
      return {
        ...row,
        order: idx + 1,
        month: /^month\s/i.test(rawMonth) ? rawMonth : `Month ${rawMonth}`,
        week: /^week\s/i.test(rawWeek) ? rawWeek : `Week ${rawWeek}`,
        shortTitle,
        channel: row.channel || row.platform || 'YouTube',
        url,
        notes: row.notes || '',
      };
    })
    .filter((lec) => lec.shortTitle);
}

export default function AdminCourseFormPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [showPreview, setShowPreview] = useState(false);
  const [seedFileName, setSeedFileName] = useState('');
  const [seedLectures, setSeedLectures] = useState([]);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'Development',
    bannerUrl: '',
    description: '',
    level: 'Beginner',
  });

  const normalizeBannerUrl = (val) => {
    const trimmed = (val || '').trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
      return trimmed;
    }
    return `/banners/${trimmed}`;
  };

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const normalized = { ...payload, bannerUrl: normalizeBannerUrl(payload.bannerUrl) };
      const res = await api.post('/admin/courses', normalized);
      const courseId = res.data?.course?.id || normalized.slug;
      if (seedLectures.length > 0) {
        await api.post(`/admin/courses/${courseId}/import`, { lectures: seedLectures });
      }
      return res;
    },
    onSuccess: () => {
      addToast(
        seedLectures.length > 0
          ? `Course created with ${seedLectures.length} lectures`
          : 'Course created'
      );
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      navigate('/admin');
    },
    onError: (err) => addToast(err?.response?.data?.error || 'Failed to create course', 'error'),
  });

  const handleSeedFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSeedFileName(file.name);
    const text = await file.text();
    const parsed = parseCsvLectures(text);
    setSeedLectures(parsed);

    const baseName = file.name.replace(/\.csv$/i, '');
    const autoTitle = baseName
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
    const autoSlug = baseName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const isDsa = /dsa|leetcode|sheet|algorithm/i.test(baseName);

    setForm((prev) => ({
      ...prev,
      title: prev.title || autoTitle,
      slug: prev.slug || autoSlug,
      category: prev.category === 'Development' && isDsa ? 'DSA' : prev.category,
    }));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#14142B]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Admin
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-[#14142B]">Create Course</h1>

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(form);
          }}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Input
              label="Slug"
              required
              placeholder="e.g. computer-networks"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
            <Input
              label="Category"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <Input
              label="Banner Filename or URL (1040 × 1690 px, 8:13)"
              placeholder="e.g. computer-networks-banner.png"
              value={form.bannerUrl}
              onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
            />
          </div>

          {form.bannerUrl && (
            <div className="w-32 aspect-[8/13] overflow-hidden squircle-lg border border-[#E5E7EB] bg-[#EEF2F7]">
              <img
                src={normalizeBannerUrl(form.bannerUrl)}
                alt="Banner preview"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-sm font-medium text-[#14142B]">
                Description (Markdown: ## heading, ### section, **bold**, *italic*, - bullet, &gt; credits)
              </label>
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className="text-xs font-semibold text-[#2F6BFF] hover:underline"
              >
                {showPreview ? 'Edit Markdown' : 'Live Preview'}
              </button>
            </div>
            {showPreview ? (
              <div className="min-h-[180px] squircle-md border border-[#E5E7EB] bg-[#F7F8FA] p-4">
                <CourseDescriptionMarkdown content={form.description} />
              </div>
            ) : (
              <textarea
                rows={8}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full squircle-md border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#14142B] placeholder:text-[#6B7280] focus:border-[#2F6BFF] focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14142B]">
              Seed File (CSV)
            </label>
            <label className="flex cursor-pointer items-center justify-between squircle-sm border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#4B5563] hover:border-[#2F6BFF]">
              <span className="flex items-center gap-2 truncate">
                <Upload className="h-4 w-4 shrink-0 text-[#2F6BFF]" />
                {seedFileName || 'Choose CSV file (month, week, short_title, channel, url, notes)'}
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleSeedFileChange}
                className="hidden"
              />
            </label>
            {seedLectures.length > 0 && (
              <p className="mt-1.5 text-xs font-medium text-[#16A34A]">
                Parsed {seedLectures.length} lectures ready to import
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/admin">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Course'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
