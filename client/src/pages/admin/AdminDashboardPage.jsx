import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, Plus, Upload, Pencil } from 'lucide-react';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { CsvImporterModal } from '../../components/admin/CsvImporterModal';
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
      const url =
        row.url || row.link || row.video_url || row.youtube || row.problem_link || '';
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

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', category: '', bannerUrl: '' });
  const [editSeedFileName, setEditSeedFileName] = useState('');
  const [editSeedLectures, setEditSeedLectures] = useState([]);
  const [seedFileName, setSeedFileName] = useState('');
  const [seedLectures, setSeedLectures] = useState([]);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    description: '',
    bannerUrl: '',
    category: 'Development',
    level: 'Beginner',
  });

  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: async () => (await api.get('/admin/overview')).data,
  });

  const { data: coursesData } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: async () => (await api.get('/admin/courses')).data.courses || [],
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get('/admin/users')).data.users || [],
  });

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post('/admin/courses', payload);
      const courseId = res.data?.course?.id || payload.slug;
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
      setCreateOpen(false);
      setSeedFileName('');
      setSeedLectures([]);
      setForm({
        title: '',
        slug: '',
        description: '',
        category: 'Development',
        level: 'Beginner',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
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
      description:
        prev.description ||
        `Structured ${parsed.length}-lecture roadmap imported from ${file.name}.`,
    }));
  };

  const updateCourseMutation = useMutation({
    mutationFn: async ({ id, title, category, bannerUrl, lectures }) => {
      await api.patch(`/admin/courses/${id}`, { title, category, bannerUrl });
      if (lectures.length > 0) {
        await api.post(`/admin/courses/${id}/import`, { lectures });
      }
    },
    onSuccess: () => {
      addToast(
        editSeedLectures.length > 0
          ? `Course updated with ${editSeedLectures.length} lectures`
          : 'Course updated'
      );
      setEditTarget(null);
      setEditSeedFileName('');
      setEditSeedLectures([]);
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
    },
    onError: (err) => addToast(err?.response?.data?.error || 'Failed to update course', 'error'),
  });

  const handleEditSeedFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditSeedFileName(file.name);
    const text = await file.text();
    setEditSeedLectures(parseCsvLectures(text));
  };

  const togglePublish = useMutation({
    mutationFn: ({ id, published }) => api.patch(`/admin/courses/${id}`, { published }),
    onSuccess: () => {
      addToast('Course updated');
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
    },
  });

  const deleteCourse = useMutation({
    mutationFn: (id) => api.delete(`/admin/courses/${id}`),
    onSuccess: () => {
      addToast('Course deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const toggleRole = useMutation({
    mutationFn: ({ uid, role }) => api.patch(`/admin/users/${uid}/role`, { role }),
    onSuccess: () => {
      addToast('User role updated');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#14142B]">Admin Dashboard</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" /> Import CSV
          </Button>
          <Link to="/admin/courses/new">
            <Button variant="orange">
              <Plus className="h-4 w-4" /> New Course
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Counts */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold text-[#6B7280]">Total Users</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#14142B]">
            {overview?.usersCount ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold text-[#6B7280]">Total Courses</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#2F6BFF]">
            {overview?.coursesCount ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold text-[#6B7280]">Total Enrollments</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#16A34A]">
            {overview?.enrollmentsCount ?? 0}
          </p>
        </Card>
      </div>

      {/* Courses */}
      <Card>
        <h2 className="mb-4 text-lg font-bold text-[#14142B]">Courses</h2>
        <div className="divide-y divide-[#E5E7EB]">
          {(coursesData || []).map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <p className="font-semibold text-[#14142B]">{c.title}</p>
                <p className="text-xs text-[#6B7280]">
                  {c.category} · {c.totalLectures || 0} lectures
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={c.published ? 'success' : 'neutral'}>
                  {c.published ? 'Published' : 'Draft'}
                </Badge>
                <button
                  type="button"
                  onClick={() => togglePublish.mutate({ id: c.id, published: !c.published })}
                  className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                    c.published
                      ? 'border border-[#F59E0B]/40 bg-[#FEF3C7] text-[#B45309] hover:bg-[#F59E0B] hover:text-white'
                      : 'bg-[#16A34A] text-white shadow-xs hover:bg-[#15803D]'
                  }`}
                >
                  {c.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  aria-label={`Edit ${c.title}`}
                  onClick={() => {
                    setEditTarget(c);
                    setEditForm({
                      title: c.title || '',
                      category: c.category || '',
                      bannerUrl: c.bannerUrl || '',
                    });
                    setEditSeedFileName('');
                    setEditSeedLectures([]);
                  }}
                  className="cursor-pointer rounded-[8px] bg-[#2F6BFF]/10 p-2 text-[#2F6BFF] transition-all hover:bg-[#2F6BFF] hover:text-white active:scale-95"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${c.title}`}
                  onClick={() => {
                    setDeleteTarget(c);
                    setDeleteConfirmText('');
                  }}
                  className="cursor-pointer rounded-[8px] bg-[#FEE2E2] p-2 text-[#DC2626] transition-all hover:bg-[#DC2626] hover:text-white active:scale-95"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Users */}
      <Card>
        <h2 className="mb-4 text-lg font-bold text-[#14142B]">Users</h2>
        <div className="divide-y divide-[#E5E7EB]">
          {(usersData || []).map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-semibold text-[#14142B]">{u.name || 'Learner'}</p>
                <p className="text-xs text-[#6B7280]">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u.role === 'admin' ? 'orange' : 'neutral'}>{u.role}</Badge>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    toggleRole.mutate({
                      uid: u.id,
                      role: u.role === 'admin' ? 'student' : 'admin',
                    })
                  }
                >
                  Make {u.role === 'admin' ? 'Student' : 'Admin'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Course" maxWidth="max-w-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(form);
          }}
          className="max-h-[75vh] space-y-4 overflow-y-auto pr-1"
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
              placeholder="e.g. react-mastery"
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
              label="Banner URL (1040 × 1690 px, 8:13)"
              placeholder="/banners/java-full-stack-banner.png"
              value={form.bannerUrl}
              onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14142B]">
              Description (Markdown: ## heading, ### section, **bold**, *italic*, - bullet, &gt; credits)
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full squircle-md border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#14142B] placeholder:text-[#6B7280] focus:border-[#2F6BFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14142B]">
              Seed File (CSV)
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-[12px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#4B5563] hover:border-[#2F6BFF]">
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
          <Button type="submit" disabled={createMutation.isPending} className="w-full">
            {createMutation.isPending ? 'Creating...' : 'Create Course'}
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteConfirmText('');
        }}
        title="Confirm Delete Course"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!deleteTarget || deleteConfirmText.trim() !== deleteTarget.title) return;
            deleteCourse.mutate(deleteTarget.id, {
              onSuccess: () => {
                setDeleteTarget(null);
                setDeleteConfirmText('');
              },
            });
          }}
          className="space-y-4"
        >
          <p className="text-sm text-[#4B5563]">
            This will permanently delete{' '}
            <strong className="text-[#14142B]">&quot;{deleteTarget?.title}&quot;</strong> and all
            its lectures, enrollments, and progress data.
          </p>
          <Input
            label={`Type "${deleteTarget?.title || ''}" to confirm`}
            placeholder={deleteTarget?.title || ''}
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setDeleteTarget(null);
                setDeleteConfirmText('');
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                deleteCourse.isPending || deleteConfirmText.trim() !== deleteTarget?.title
              }
              className="bg-[#DC2626] hover:bg-[#B91C1C] text-white"
            >
              {deleteCourse.isPending ? 'Deleting...' : 'Confirm Delete'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Course"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editTarget) return;
            updateCourseMutation.mutate({
              id: editTarget.id,
              title: editForm.title,
              category: editForm.category,
              bannerUrl: editForm.bannerUrl,
              lectures: editSeedLectures,
            });
          }}
          className="space-y-4"
        >
          <Input
            label="Title"
            required
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
          />
          <Input
            label="Category"
            required
            value={editForm.category}
            onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
          />
          <Input
            label="Banner URL (Recommended: 1040 x 1690 px, 8:13)"
            placeholder="/banners/java-full-stack-banner.png"
            value={editForm.bannerUrl}
            onChange={(e) => setEditForm({ ...editForm, bannerUrl: e.target.value })}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14142B]">
              Update Seed File (CSV, optional)
            </label>
            <label className="flex cursor-pointer items-center justify-between squircle-sm border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#4B5563] hover:border-[#2F6BFF]">
              <span className="flex items-center gap-2 truncate">
                <Upload className="h-4 w-4 shrink-0 text-[#2F6BFF]" />
                {editSeedFileName || 'Choose CSV file to add/update lectures'}
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleEditSeedFileChange}
                className="hidden"
              />
            </label>
            {editSeedLectures.length > 0 && (
              <p className="mt-1.5 text-xs font-medium text-[#16A34A]">
                Parsed {editSeedLectures.length} lectures ready to import
              </p>
            )}
          </div>
          <Button type="submit" disabled={updateCourseMutation.isPending} className="w-full">
            {updateCourseMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </Modal>

      <CsvImporterModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        courses={coursesData || []}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
          queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
        }}
      />
    </div>
  );
}
