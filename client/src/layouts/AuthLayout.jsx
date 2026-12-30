import { Outlet } from 'react-router-dom';
import { Logo } from '../components/ui/Logo';
import { Card } from '../components/ui/Card';

export function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8FA] px-4 py-12">
      <div className="mb-6">
        <Logo size="lg" />
      </div>
      <Card className="w-full max-w-md p-6 sm:p-8">
        <Outlet />
      </Card>
      <p className="mt-6 text-xs text-[#6B7280]">
        100% Free Forever — No credit card required.
      </p>
    </div>
  );
}
