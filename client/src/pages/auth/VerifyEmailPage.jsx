import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { useAuth, mapAuthError } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export default function VerifyEmailPage() {
  const { user, resendVerification } = useAuth();
  const { addToast } = useToast();
  const [sending, setSending] = useState(false);

  const handleResend = async () => {
    setSending(true);
    try {
      await resendVerification();
      addToast('Verification email sent');
    } catch (err) {
      addToast(mapAuthError(err), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#2F6BFF]/10 text-[#2F6BFF]">
        <MailCheck className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-[#14142B]">Verify your email</h1>
      <p className="mt-2 text-sm text-[#6B7280]">
        We sent a verification link to{' '}
        <span className="font-semibold text-[#14142B]">{user?.email || 'your email'}</span>.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Link to="/app">
          <Button className="w-full">Continue to Dashboard</Button>
        </Link>
        <Button variant="secondary" onClick={handleResend} disabled={sending} className="w-full">
          {sending ? 'Sending...' : 'Resend verification email'}
        </Button>
      </div>
    </div>
  );
}
