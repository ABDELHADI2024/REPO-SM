'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Accueil() {
  const router = useRouter();
  useEffect(() => {
    supabase().auth.getUser().then(({ data }) => {
      router.replace(data.user ? '/dashboard' : '/login');
    });
  }, [router]);
  return <p className="p-8 text-slate-500">Chargement...</p>;
}
