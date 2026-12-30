import { useState } from 'react';
import { Upload, Download, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';

const LESSON_FIELDS = [
  { value: 'ignore', label: 'Ignore' },
  { value: 'title', label: 'title (Required)' },
  { value: 'videoUrl', label: 'videoUrl (Required)' },
  { value: 'channel', label: 'channel' },
  { value: 'sectionOrder', label: 'sectionOrder' },
  { value: 'sectionTitle', label: 'sectionTitle' },
  { value: 'lessonOrder', label: 'lessonOrder' },
  { value: 'durationMinutes', label: 'durationMinutes' },
  { value: 'notes', label: 'notes' },
  { value: 'month', label: 'month' },
];

const DSA_FIELDS = [
  { value: 'ignore', label: 'Ignore' },
  { value: 'title', label: 'title (Required)' },
  { value: 'solveUrl', label: 'solveUrl (Required)' },
  { value: 'topic', label: 'topic (Required)' },
  { value: 'id', label: 'id' },
  { value: 'topicOrder', label: 'topicOrder' },
  { value: 'subtopic', label: 'subtopic' },
  { value: 'orderInTopic', label: 'orderInTopic' },
  { value: 'difficulty', label: 'difficulty' },
  { value: 'companies', label: 'companies' },
  { value: 'companyCount', label: 'companyCount' },
  { value: 'platform', label: 'platform' },
  { value: 'isFree', label: 'isFree' },
];

const LESSON_TEMPLATE =
  'section_order,section_title,lesson_order,title,channel,video_url,duration_minutes,notes\n' +
  '1,Month 1 - Week 1,1,Introduction to Java,Coder Army,https://www.youtube.com/watch?v=LBqE4YOvhyc,45,First lecture\n';

const DSA_TEMPLATE =
  'id,topic_order,topic,subtopic,order_in_topic,title,difficulty,companies,company_count,solve_url,platform,is_free\n' +
  'arr-1,1,Arrays,Two Pointers,1,Two Sum,Easy,"Amazon;Google",2,https://leetcode.com/problems/two-sum/,LeetCode,true\n';

function downloadCsv(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function CsvImporterModal({ open, onClose, courses = [], onSuccess }) {
  const { addToast } = useToast();
  const [importType, setImportType] = useState('lessons');
  const [courseId, setCourseId] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [mapping, setMapping] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const reset = () => {
    setFile(null);
    setPreview(null);
    setMapping({});
    setResult(null);
  };

  const runPreview = async (selectedFile, nextMapping = null, nextType = importType, nextCourseId = courseId) => {
    if (!selectedFile) return;
    setLoading(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      fd.append('importType', nextType);
      if (nextCourseId) fd.append('courseId', nextCourseId);
      if (nextMapping) fd.append('mapping', JSON.stringify(nextMapping));

      const { data } = await api.post('/admin/import/preview', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPreview(data);
      setMapping(data.suggestedMapping || {});
    } catch (err) {
      addToast(err?.response?.data?.error || 'Failed to preview CSV', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    runPreview(f, null, importType, courseId);
  };

  const handleMappingChange = (col, target) => {
    const next = { ...mapping, [col]: target };
    setMapping(next);
    runPreview(file, next, importType, courseId);
  };

  const requiredFields = importType === 'dsa' ? ['title', 'solveUrl', 'topic'] : ['title', 'videoUrl'];
  const mappedTargets = new Set(Object.values(mapping));
  const allRequiredMapped = requiredFields.every((f) => mappedTargets.has(f));
  const canConfirm =
    file &&
    preview &&
    allRequiredMapped &&
    preview.validRows > 0 &&
    (importType === 'dsa' || Boolean(courseId)) &&
    !loading;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('importType', importType);
      if (courseId) fd.append('courseId', courseId);
      fd.append('mapping', JSON.stringify(mapping));

      const { data } = await api.post('/admin/import/confirm', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(data);
      addToast(`Imported ${data.imported}, updated ${data.updated}, skipped ${data.skipped}`);
      onSuccess?.();
    } catch (err) {
      addToast(err?.response?.data?.error || 'Import failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fieldOptions = importType === 'dsa' ? DSA_FIELDS : LESSON_FIELDS;

  return (
    <Modal open={open} onClose={onClose} title="Universal CSV Importer">
      <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        {/* Step 1: Import Type */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
            What are you importing?
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setImportType('lessons');
                reset();
              }}
              className={`rounded-[10px] border px-3 py-2 text-sm font-semibold transition-colors ${
                importType === 'lessons'
                  ? 'border-[#2F6BFF] bg-[#2F6BFF]/10 text-[#2F6BFF]'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563]'
              }`}
            >
              Course lessons
            </button>
            <button
              type="button"
              onClick={() => {
                setImportType('dsa');
                reset();
              }}
              className={`rounded-[10px] border px-3 py-2 text-sm font-semibold transition-colors ${
                importType === 'dsa'
                  ? 'border-[#2F6BFF] bg-[#2F6BFF]/10 text-[#2F6BFF]'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563]'
              }`}
            >
              DSA questions
            </button>
          </div>
        </div>

        {/* Template Download */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadCsv('lessons-template.csv', LESSON_TEMPLATE)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[#14142B] hover:border-[#2F6BFF]"
          >
            <Download className="h-3.5 w-3.5 text-[#2F6BFF]" />
            Download Lessons Template CSV
          </button>
          <button
            type="button"
            onClick={() => downloadCsv('dsa-template.csv', DSA_TEMPLATE)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[#14142B] hover:border-[#2F6BFF]"
          >
            <Download className="h-3.5 w-3.5 text-[#2F6BFF]" />
            Download DSA Template CSV
          </button>
        </div>

        {/* Course Selector for Lessons */}
        {importType === 'lessons' && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#14142B]">
              Target Course
            </label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full rounded-[10px] border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#14142B]"
            >
              <option value="">Select a course...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* File Picker */}
        <label className="flex cursor-pointer items-center justify-between rounded-[12px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm text-[#4B5563] hover:border-[#2F6BFF]">
          <span className="flex items-center gap-2 truncate">
            <Upload className="h-4 w-4 shrink-0 text-[#2F6BFF]" />
            {file ? file.name : 'Choose CSV file to preview & map columns'}
          </span>
          <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
        </label>

        {/* Mapping Preview */}
        {preview && (
          <div className="space-y-4 rounded-[12px] border border-[#E5E7EB] bg-[#F7F8FA] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#14142B]">
                Total: {preview.totalRows} · Valid: {preview.validRows} · Errors/Warnings:{' '}
                {preview.errors.length}
              </span>
              {!allRequiredMapped && (
                <span className="font-semibold text-[#DC2626]">
                  Map required fields: {requiredFields.filter((f) => !mappedTargets.has(f)).join(', ')}
                </span>
              )}
            </div>

            {preview.ignoredColumns?.length > 0 && (
              <div className="flex items-start gap-2 rounded-lg bg-[#FEF3C7] p-2.5 text-xs text-[#92400E]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>Ignored columns: {preview.ignoredColumns.join(', ')}</span>
              </div>
            )}

            {/* Column Mapping Dropdowns */}
            <div className="grid gap-2 sm:grid-cols-2">
              {preview.detectedColumns.map((col) => (
                <div key={col} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 border border-[#E5E7EB]">
                  <span className="truncate text-xs font-medium text-[#14142B]">{col}</span>
                  <select
                    value={mapping[col] || 'ignore'}
                    onChange={(e) => handleMappingChange(col, e.target.value)}
                    className="rounded border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-1 text-xs text-[#14142B]"
                  >
                    {fieldOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Validation Errors */}
            {preview.errors.length > 0 && (
              <div className="max-h-28 overflow-y-auto rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-2.5 text-xs text-[#991B1B] space-y-1">
                {preview.errors.slice(0, 20).map((err, i) => (
                  <p key={i}>{err.reason}</p>
                ))}
              </div>
            )}

            {/* First 10 Normalized Rows Preview */}
            {preview.previewRows.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] text-[#6B7280]">
                    <tr>
                      <th className="px-2.5 py-1.5">Title</th>
                      <th className="px-2.5 py-1.5">
                        {importType === 'dsa' ? 'Topic' : 'Section'}
                      </th>
                      <th className="px-2.5 py-1.5">
                        {importType === 'dsa' ? 'Difficulty' : 'Channel'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {preview.previewRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-2.5 py-1.5 font-medium text-[#14142B]">{row.title}</td>
                        <td className="px-2.5 py-1.5 text-[#4B5563]">
                          {importType === 'dsa' ? row.topic : row.sectionTitle}
                        </td>
                        <td className="px-2.5 py-1.5 text-[#4B5563]">
                          {importType === 'dsa' ? row.difficulty : row.channel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Final Import Summary */}
        {result && (
          <div className="flex items-center gap-2 rounded-lg bg-[#DCFCE7] p-3 text-xs font-semibold text-[#166534]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Imported: {result.imported} · Updated: {result.updated} · Skipped: {result.skipped}
            </span>
          </div>
        )}

        <Button onClick={handleConfirm} disabled={!canConfirm} className="w-full">
          {loading ? 'Processing...' : 'Confirm & Import'}
        </Button>
      </div>
    </Modal>
  );
}
