import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth, mapAuthError } from '../../context/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await resetPassword(values.email);
      setSent(true);
    } catch (err) {
      setServerError(mapAuthError(err));
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14142B]">Reset password</h1>
      <p className="mt-1 text-sm text-[#6B7280]">
        Enter your email and we will send you a password reset link.
      </p>

      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-[10px] border border-[#DC2626]/30 bg-[#DC2626]/10 px-3.5 py-2.5 text-sm font-medium text-[#DC2626]"
        >
          {serverError}
        </div>
      )}

      {sent ? (
        <div className="mt-6 rounded-[10px] border border-[#16A34A]/30 bg-[#16A34A]/10 p-4 text-sm text-[#14142B]">
          Password reset email sent. Check your inbox and follow the link to set a new password.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Sending...' : 'Send reset link'}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[#6B7280]">
        Remembered your password?{' '}
        <Link to="/login" className="font-semibold text-[#2F6BFF] hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
