import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MailCheck,
  ArrowRight,
} from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../api/authApi';
import { getPendingVerificationEmail } from '../utils/tokenStorage';

const OTP_LENGTH = 6;

export default function VerifyEmailPage() {
  const { verifyEmail, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const initialEmail = location.state?.email || getPendingVerificationEmail() || '';
  const initialBanner = location.state?.message || '';

  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const inputRefs = useRef([]);

  function handleDigitChange(index, value) {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Handle multi-character input (e.g. mobile autofill)
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < OTP_LENGTH; i += 1) {
        next[i] = cleaned[i] || '';
      }
      setDigits(next);
      const focusIndex = Math.min(cleaned.length, OTP_LENGTH - 1);
      inputRefs.current[focusIndex]?.focus();
      setError('');
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    setError('');

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setDigits(next);
    setError('');
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const otp = digits.join('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (otp.length < 4) {
      setError('Please enter the verification OTP sent to your email.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await verifyEmail({
        email: email.trim(),
        otp,
      });
      const message = res?.message || 'Email verified successfully';
      setSuccessMsg(message);

      setTimeout(() => {
        if (isAuthenticated) {
          navigate('/profile');
        } else {
          navigate('/signin', {
            state: {
              email: email.trim(),
              verifiedMessage: `${message}. You can now sign in.`,
            },
          });
        }
      }, 1200);
    } catch (err) {
      setError(extractApiError(err, 'Invalid or expired OTP. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the OTP code sent to your inbox to activate your account"
      footer={
        <p>
          Already verified?{' '}
          <Link to="/signin" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {initialBanner && !successMsg && !error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-3 text-sm text-indigo-800">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <span>{initialBanner}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg} — redirecting...</span>
          </div>
        )}

        <div>
          <label htmlFor="verify-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="verify-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="asha@example.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            6-Digit Verification OTP
          </label>
          <div className="grid grid-cols-6 gap-2 sm:gap-3" onPaste={handlePaste}>
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                aria-label={`OTP digit ${index + 1}`}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 text-center font-mono text-lg font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || Boolean(successMsg)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Verifying email...</span>
            </>
          ) : (
            <>
              <span>Verify Email</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
