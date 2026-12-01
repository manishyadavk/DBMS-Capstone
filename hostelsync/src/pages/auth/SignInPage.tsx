import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '../../components/ui/Button';
import { Checkbox, Field, Input } from '../../components/ui/Field';
import { InlineAlert } from '../../components/ui/States';
import { PasswordInput } from './PasswordInput';
import { authService } from '../../services/authService';
import { errorMessage } from '../../lib/errors';
import { isEmail } from '../../lib/validation';

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  const notice = (location.state as { notice?: string } | null)?.notice;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = 'Enter a valid e-mail address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await authService.signIn(email, password, remember);
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to HostelSync"
      description="Welcome back. Use the e-mail you registered with."
      footer={
        <>
          New resident?{' '}
          <Link to="/sign-up" className="font-medium text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {notice && <InlineAlert tone="success">{notice}</InlineAlert>}
        {formError && (
          <InlineAlert tone="danger" icon={<AlertCircle />}>
            {formError}
          </InlineAlert>
        )}
        <Field label="E-mail" error={errors.email}>
          {(id, d) => (
            <Input
              id={id}
              aria-describedby={d}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@university.edu"
              value={email}
              invalid={!!errors.email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10"
            />
          )}
        </Field>
        <Field
          label="Password"
          error={errors.password}
          labelAction={
            <Link to="/forgot-password" className="text-[13px] font-medium text-brand-600 hover:text-brand-700">
              Forgot password?
            </Link>
          }
        >
          {(id, d) => (
            <PasswordInput
              id={id}
              aria-describedby={d}
              autoComplete="current-password"
              value={password}
              invalid={!!errors.password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </Field>
        <Checkbox label="Keep me signed in on this device" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        <Button type="submit" variant="primary" size="lg" block loading={loading}>
          Sign in
        </Button>
      </form>
      <p className="mt-6 rounded-lg border border-line bg-subtle px-3.5 py-3 text-[12.5px] leading-relaxed text-ink-3">
        Staff and warden accounts are created by your hostel administration. If you were invited as staff, sign up
        with the e-mail address your warden used.
      </p>
    </AuthLayout>
  );
}
