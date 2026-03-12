'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Loader2, Building2, Sparkles } from 'lucide-react'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'

interface LoginForm {
  email: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    defaultValues: { email: 'admin@corp.com', password: 'Admin@123' }
  })

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    try {
      const res = await authApi.login(data)
      const { user, token } = res.data.data
      setAuth(user, token)
      toast.success(`Welcome back, ${user.firstName}! 👋`)
      router.push('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-[#030308]">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/40 via-purple-950/40 to-slate-950/40" />
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-16 w-full">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/20">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-white font-black text-2xl tracking-tighter uppercase">PLATFORM</span>
              <span className="text-indigo-400 text-[10px] font-black tracking-[0.2em] block uppercase">Management OS</span>
            </div>
          </div>

          {/* Hero text */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-5 py-2 text-[10px] font-black uppercase tracking-widest text-indigo-200">
              <Sparkles className="w-3.5 h-3.5" />
              Next-Gen Enterprise Resource Planning
            </div>
            <h1 className="text-6xl font-black text-white leading-[0.9] tracking-tighter">
              DRIVE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                EXCELLENCE.
              </span>
            </h1>
            <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm">
              An ecosystem designed for precision management, seamless workforce scaling, and enterprise intelligence.
            </p>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-6 max-w-md">
              {[
                { label: 'Deployed Units', value: '1.2M' },
                { label: 'System Uptime', value: '99.9%' },
                { label: 'Security Grade', value: 'AAA' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-black text-white tracking-tighter">{s.value}</div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">
            System v2.4.0 — Secure Core Enabled
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background relative overflow-hidden">
         <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full" />
         
        <div className="w-full max-w-sm space-y-10 animate-in relative z-10">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <span className="font-black text-xl text-white tracking-tighter uppercase">PLATFORM</span>
          </div>

          <div className="space-y-2">
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase">Authenticate</h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Access management directory</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Identity Vector</label>
              <input
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' }
                })}
                type="email"
                placeholder="admin@corp.com"
                className="w-full px-5 py-4 rounded-2xl border border-white/5 bg-white/5 text-white placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Security Key</label>
              <div className="relative">
                <input
                  {...register('password', { required: 'Password is required' })}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full px-5 py-4 pr-14 rounded-2xl border border-white/5 bg-white/5 text-white placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-indigo-400 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 text-white text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-indigo-500/20 hover:opacity-90 transition-all flex items-center justify-center gap-3"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</>
              ) : (
                'Initialize Session'
              )}
            </button>
          </form>

          {/* Credentials hint */}
          <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1.5">Default Vector</p>
            <p className="text-xs text-slate-500 font-medium">
              Vector: <span className="text-slate-300">admin@corp.com</span> <br/>
              Key: <span className="text-slate-300">Admin@123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
