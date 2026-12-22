import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import KnotMark from './KnotMark';

interface LoginFormProps {
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  error: string;
  submitting: boolean;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const LoginForm = ({
  email,
  setEmail,
  password,
  setPassword,
  error,
  submitting,
  onSubmit,
}: LoginFormProps) => (
  <div className="grid min-h-dvh lg:grid-cols-2">
    <div className="flex flex-col px-6 py-8 sm:px-12">
      <Link href="/" className="self-start rounded-sm" aria-label="Нүүр хуудас">
        <Image src="/images/logo_2.png" alt="ЭМДҮЗ" width={138} height={50} priority style={{ height: 'auto' }} />
      </Link>
      <div className="m-auto w-full max-w-[380px] py-12">
        <h1 className="text-[34px] font-semibold tracking-[-0.025em] text-slate-900">Нэвтрэх</h1>
        <p className="mt-2 text-[16px] text-slate-600">Сайтын удирдлагын хэсэг.</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="label">
              Имэйл хаяг
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Нууц үг
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-[15px] text-rose-800">
              {error}
            </p>
          )}
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Нэвтэрч байна…' : 'Нэвтрэх'}
          </button>
        </form>
      </div>
    </div>
    <div className="surface-deep surface-bright relative hidden overflow-hidden lg:block">
      <KnotMark draw tone="current" className="absolute -bottom-[12%] -right-[18%] w-[95%] opacity-90" />
    </div>
  </div>
);

export default LoginForm;
