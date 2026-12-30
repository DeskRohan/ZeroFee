import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';

export default function SettingsPage() {
  const { profile, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const savedPrefs = (() => {
    try {
      return JSON.parse(localStorage.getItem('zerofee_profile_prefs') || '{}');
    } catch {
      return {};
    }
  })();

  const [form, setForm] = useState({
    name: savedPrefs.name || profile?.name || '',
    college: savedPrefs.college || '',
    targetRole: savedPrefs.targetRole || 'Software Engineer (SDE)',
    gradYear: savedPrefs.gradYear || '2026',
    dailyGoal: savedPrefs.dailyGoal || '2 lectures / problems per day',
    githubUrl: savedPrefs.githubUrl || '',
  });

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('zerofee_profile_prefs', JSON.stringify(form));
    addToast('Profile settings saved');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14142B]">Settings</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Manage your learner profile, tech goals, and account session.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#14142B]">Learner Profile</h2>
              <p className="text-xs text-[#6B7280]">
                {profile?.email} · {profile?.role || 'student'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
            />
            <Input
              label="College / Organization"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              placeholder="e.g. XYZ Institute of Technology"
            />
            <Input
              label="Target Role"
              value={form.targetRole}
              onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              placeholder="e.g. SDE, Full-Stack, Data"
            />
            <Input
              label="Graduation Year"
              value={form.gradYear}
              onChange={(e) => setForm({ ...form, gradYear: e.target.value })}
              placeholder="e.g. 2026"
            />
            <Input
              label="Daily Study Goal"
              value={form.dailyGoal}
              onChange={(e) => setForm({ ...form, dailyGoal: e.target.value })}
              placeholder="e.g. 2 lectures / day"
            />
            <Input
              label="GitHub / LinkedIn URL"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="https://github.com/username"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#14142B]">Session</h2>
          <p className="text-sm text-[#6B7280]">Sign out of your ZeroFee account on this device.</p>
        </div>
        <Button variant="danger" onClick={handleLogout}>
          Sign Out
        </Button>
      </Card>
    </div>
  );
}
