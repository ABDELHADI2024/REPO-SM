'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button, cn, brandToCssVars, type Brand } from '@sms/ui';
import { LOCALES, makeT, type Locale, dirOf } from '@sms/i18n';
import { chargerSession, type SessionFonction } from '@/lib/session';
import { supabase } from '@/lib/supabase';

const NAV = [
  { href: '/dashboard', key: 'nav.dashboard' },
  { href: '/eleves', key: 'nav.students' },
  { href: '/classes', key: 'nav.classes' },
  { href: '/emploi-du-temps', key: 'nav.timetable' },
  { href: '/presences', key: 'nav.attendance' },
  { href: '/notes', key: 'nav.grades' },
  { href: '/finances', key: 'nav.finance' },
  { href: '/admissions', key: 'nav.admissions' },
  { href: '/communication', key: 'nav.communication' },
  { href: '/parametres', key: 'nav.settings' },
];

/** Navigation par fonction : les parents/eleves ne voient que leur portail. */
function navPour(fonctionCle: string) {
  if (['parent', 'eleve'].includes(fonctionCle)) {
    return NAV.filter((n) => ['/dashboard', '/notes', '/communication'].includes(n.href));
  }
  if (['enseignant'].includes(fonctionCle)) {
    return NAV.filter((n) => ['/dashboard', '/classes', '/emploi-du-temps', '/presences', '/notes', '/communication'].includes(n.href));
  }
  return NAV;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<SessionFonction[] | null>(null);
  const [etabActif, setEtabActif] = useState<SessionFonction | null>(null);
  const [locale, setLocale] = useState<Locale>('fr');

  useEffect(() => {
    chargerSession().then((s) => {
      if (s.length === 0) { router.replace('/login'); return; }
      setSession(s);
      setEtabActif((prev) => prev ?? s[0]);
      const l = localStorage.getItem('sms:locale') as Locale | null;
      if (l) setLocale(l);
    });
  }, [router]);

  useEffect(() => {
    if (etabActif) {
      const brand: Brand = {
        nom: etabActif.etablissementNom,
        logoUrl: etabActif.logoUrl,
        couleurPrimaire: etabActif.couleurPrimaire,
        couleurSecondaire: etabActif.couleurSecondaire,
      };
      Object.entries(brandToCssVars(brand)).forEach(([k, v]) =>
        document.documentElement.style.setProperty(k, v));
      document.documentElement.setAttribute('dir', dirOf(locale));
      document.documentElement.setAttribute('lang', locale);
      localStorage.setItem('sms:locale', locale);
    }
  }, [etabActif, locale]);

  const t = useMemo(() => makeT(locale), [locale]);

  if (!session || !etabActif) {
    return <p className="p-8 text-slate-500">Chargement de la session...</p>;
  }

  const nav = navPour(etabActif.fonctionCle);

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-e border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-sm font-bold text-white">
            {etabActif.etablissementNom.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{etabActif.etablissementNom}</p>
            <p className="truncate text-xs text-slate-500">{etabActif.fonctionCle.replace(/_/g, ' ')}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 px-2 pb-4">
          {nav.map((item) => (
            <a key={item.href} href={item.href}
              className={cn('block rounded-lg px-3 py-2 text-sm',
                pathname === item.href ? 'bg-[var(--brand-primary)] text-white' : 'text-slate-600 hover:bg-slate-100')}>
              {t(item.key)}
            </a>
          ))}
          {etabActif.fonctionCle === 'super_admin' ? (
            <a href="/super-admin" className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
              {t('nav.platform')}
            </a>
          ) : null}
        </nav>
        <div className="border-t border-slate-200 p-3">
          <select
            className="mb-2 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            aria-label="Langue">
            {LOCALES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
          <select
            className="mb-2 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
            value={etabActif.etablissementId}
            onChange={(e) => setEtabActif(session.find((s) => s.etablissementId === e.target.value) ?? null)}
            aria-label="Etablissement">
            {session.map((s) => <option key={s.etablissementId} value={s.etablissementId}>{s.etablissementNom}</option>)}
          </select>
          <Button variant="secondary" className="w-full" onClick={async () => { await supabase().auth.signOut(); router.push('/login'); }}>
            {t('auth.logout')}
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden p-4 md:p-8">{children}</main>
    </div>
  );
}
