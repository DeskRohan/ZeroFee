import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { getRedirectResult } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useAuth, mapAuthError } from '../../context/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export default function LoginPage() {
  const { user, loading, login, loginWithGoogle } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/app';

  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!loading && user) {
      navigate(from, { replace: true });
    }
  }, [user, loading, navigate, from]);

  useEffect(() => {
    getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          addToast('Signed in with Google');
          navigate(from, { replace: true });
        }
      })
      .catch((err) => {
        console.error('AUTH ERROR:', err?.code, err?.message, err);
        setServerError(mapAuthError(err));
      });
  }, []);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { rememberMe: true },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values.email, values.password, values.rememberMe);
      addToast('Signed in successfully');
      navigate(from, { replace: true });
    } catch (err) {
      console.error('AUTH ERROR:', err?.code, err?.message, err);
      setServerError(`Login failed: ${err?.code || err?.message || mapAuthError(err)}`);
    }
  };

  const handleGoogle = async () => {
    setServerError('');
    try {
      const res = await loginWithGoogle();
      if (res?.redirected) return;
      addToast('Signed in with Google');
      navigate(from, { replace: true });
    } catch (err) {
      console.error('AUTH ERROR:', err?.code, err?.message, err);
      setServerError(mapAuthError(err));
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14142B]">Welcome back</h1>
      <p className="mt-1 text-sm text-[#6B7280]">Sign in to continue your free learning path.</p>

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
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-[#4B5563]">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[#E5E7EB] text-[#2F6BFF] focus:ring-[#2F6BFF]"
              {...register('rememberMe')}
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-medium text-[#2F6BFF] hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Signing in...' : 'Sign In'}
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
        New to ZeroFee?{' '}
        <Link to="/signup" state={location.state} className="font-semibold text-[#2F6BFF] hover:underline">
          Create a free account
        </Link>
      </p>
    </div>
  );
}
