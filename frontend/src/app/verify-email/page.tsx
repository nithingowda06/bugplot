'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Mail, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { verifyOtpSchema, type VerifyOtpData } from '@/lib/validations/auth';
import { useAuthActions } from '@/hooks/use-auth';
import { toast } from 'sonner';

function VerifyEmailPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get('email') || '';
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpInputs, setOtpInputs] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [loading, setLoading] = useState(false);
  const { verifyOtp, resendOtp } = useAuthActions();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<VerifyOtpData>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email,
      token: '',
    },
  });

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendCooldown]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    if (value.length > 1) {
      value = value[0];
    }
    const newInputs = [...otpInputs];
    newInputs[index] = value;
    setOtpInputs(newInputs);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    const token = newInputs.join('');
    if (token.length === 6) {
      register('token').onChange({ target: { value: token } });
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpInputs[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const chars = pasted.split('');
    chars.forEach((char, i) => {
      if (i < 6) {
        const newInputs = [...otpInputs];
        newInputs[i] = char;
        setOtpInputs(newInputs);
      }
    });
    if (chars.length === 6) {
      register('token').onChange({ target: { value: pasted } });
    }
    if (chars.length > 0) {
      inputRefs.current[Math.min(chars.length, 5)]?.focus();
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      const { error } = await resendOtp(email);
      if (error) {
        toast.error(error.message);
        return;
      }
      setResendCooldown(60);
      toast.success('Verification code resent!');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: VerifyOtpData) => {
    setLoading(true);
    try {
      const { error } = await verifyOtp(data.email, data.token);
      if (error) {
        setError('form', { message: error.message });
        setOtpInputs(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
        return;
      }
      toast.success('Email verified successfully!');
      router.push('/dashboard');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12 bg-gradient-to-br from-background via-background to-muted/50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <svg
            className="h-10 w-10 text-primary mx-auto mb-4"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" className="fill-current" />
            <path
              d="M8 12h16M8 16h12M8 20h8"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Verify your email</h1>
          <p className="mt-2 text-muted-foreground">
            We've sent a 6-digit code to <strong className="text-foreground">{email}</strong>
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Enter verification code</CardTitle>
            <CardDescription>Check your inbox (and spam folder) for the code</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="flex gap-2" role="group" aria-label="6-digit verification code">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Input
                    key={i}
                    ref={(el) => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={otpInputs[i]}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onPaste={handlePaste}
                    className={cn(
                      'w-12 h-14 text-center text-2xl font-mono',
                      otpInputs[i] ? 'border-primary' : 'border-border'
                    )}
                    disabled={loading}
                    autoComplete="one-time-code"
                    aria-label={`Digit ${i + 1}`}
                  />
                ))}
              </div>

              <input
                {...register('email')}
                type="hidden"
                readOnly
              />
              {errors.token && (
                <p className="text-sm text-destructive text-center" role="alert">
                  {errors.token.message}
                </p>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify email'
                )}
              </Button>

              {errors.form && (
                <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{errors.form.message}</span>
                </div>
              )}

              <div className="text-center text-sm text-muted-foreground">
                Didn't receive the code?{' '}
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-0 h-auto"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || loading}
                >
                  {resendCooldown > 0 ? (
                    <>
                      <RotateCcw className="mr-1 h-3 w-3 animate-spin" />
                      Resend in {formatTime(resendCooldown)}
                    </>
                  ) : (
                    'Resend code'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-3">
            <p className="text-center text-sm text-muted-foreground">
              Wrong email?{' '}
              <Button variant="ghost" size="sm" className="p-0 h-auto" onClick={() => router.push('/signup')}>
                Sign up again
              </Button>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <VerifyEmailPageContent />
    </Suspense>
  );
}