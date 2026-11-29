'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, CardBody, Input } from '@sms/ui';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function seConnecter(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErreur(null);
    const { error } = await supabase().auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { setErreur('Identifiants invalides.'); return; }
    router.push('/dashboard');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6" dir="ltr">
      <Card className="w-full max-w-md">
        <CardBody>
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-lg font-bold text-white">S</div>
            <h1 className="text-xl font-semibold">SMS PRO</h1>
            <p className="text-sm text-slate-500">Gestion scolaire multi-etablissements</p>
          </div>
          <form onSubmit={seConnecter} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">Adresse e-mail</label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@ecole.ma" autoComplete="email" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">Mot de passe</label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            {erreur ? <p className="text-sm text-red-600" role="alert">{erreur}</p> : null}
            <Button type="submit" disabled={loading} className="w-full">{loading ? 'Connexion...' : 'Se connecter'}</Button>
          </form>
        </CardBody>
      </Card>
    </main>
  );
}
