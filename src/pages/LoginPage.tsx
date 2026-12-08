import React from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Lock, Mail, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid institutional email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'dean.vance@aurelia.edu',
      password: 'aurora-demo-password',
      remember: true,
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    try {
      localStorage.setItem(
        'edutrack_admin_session',
        JSON.stringify({ email: data.email, signedInAt: new Date().toISOString() })
      );
    } catch {
      // ignore storage failure
    }
    toast.success(`Signed in as ${data.email}`);
    navigate('/dashboard');
  };

  const handleQuickDemo = () => {
    setValue('email', 'registrar@aurelia.edu');
    setValue('password', 'edutrack-2026');
    toast.success('Demo administrator session started.');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#050816] text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-36 -left-36 h-[460px] w-[460px] rounded-full bg-[#8B5CF6]/20 blur-[130px]" />
        <div className="absolute -bottom-36 -right-36 h-[460px] w-[460px] rounded-full bg-[#14B8A6]/18 blur-[130px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10 space-y-6"
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Landing Page</span>
        </button>

        <div className="rounded-3xl border border-white/15 bg-[#0C1226]/90 backdrop-blur-2xl p-7 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#14B8A6] flex items-center justify-center text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display font-bold text-base text-white">
                EduTrack Pro AI
              </div>
              <div className="text-xs text-slate-400">Administrator Portal</div>
            </div>
          </div>

          <h1 className="text-2xl font-display font-bold text-white">
            Sign in to workspace
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Access student registrations, cohort analytics, and advisor reports.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  {...register('email')}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-white/15 bg-white/[0.04] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-400 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  {...register('password')}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-white/15 bg-white/[0.04] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
                />
              </div>
              {errors.password && (
                <p className="text-xs text-rose-400 mt-1">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('remember')}
                  className="h-4 w-4 rounded accent-[#8B5CF6]"
                />
                <span>Keep session active</span>
              </label>
              <button
                type="button"
                onClick={handleQuickDemo}
                className="text-[#14B8A6] hover:underline font-medium"
              >
                Use Demo Access
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6] hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#8B5CF6]/25 transition-all"
            >
              <span>Sign In & Open Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-slate-400">
            Enrolling a new student?{' '}
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="text-white font-semibold hover:underline"
            >
              Go to Registration
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
