import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth, mapAuthError } from '../../context/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function SignupPage() {
  const { signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await signup(values.name, values.email, values.password);
      navigate('/verify-email', { state: location.state, replace: true });
    } catch (err) {
      console.error('AUTH ERROR:', err?.code, err?.message, err);
      setServerError(`Login failed: ${err?.code || err?.message || mapAuthError(err)}`);
    }
  };

  const handleGoogle = async () => {
    setServerError('');
    try {
      await loginWithGoogle();
      const from = location.state?.from?.pathname || '/app';
      navigate(from, { replace: true });
    } catch (err) {
      console.error('AUTH ERROR:', err?.code, err?.message, err);
      setServerError(`Login failed: ${err?.code || err?.message || mapAuthError(err)}`);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14142B]">Create your free account</h1>
      <p className="mt-1 text-sm text-[#6B7280]">Start learning with structured roadmaps at zero cost.</p>

      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-[10px] border border-[#DC2626]/30 bg-[#DC2626]/10 px-3.5 py-2.5 text-sm font-medium text-[#DC2626]"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Aarav Sharma"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" variant="orange" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Creating account...' : 'Create Free Account'}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E5E7EB]" />
        <span className="text-xs font-medium text-[#6B7280]">or</span>
        <div className="h-px flex-1 bg-[#E5E7EB]" />
      </div>

      <Button type="button" variant="secondary" onClick={handleGoogle} className="w-full">
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-[#6B7280]">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-[#2F6BFF] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
