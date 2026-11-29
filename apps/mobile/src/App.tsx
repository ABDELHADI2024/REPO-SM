import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { supabase } from './lib/supabase';

/** Application mobile MadrassaOS SMS : espace parent/enseignant.
 *  Connexion Supabase Auth, consultation des enfants/classes, presences et notes. */
export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState<{ email?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [eleves, setEleves] = useState<{ id: string; nom: string; prenom: string }[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    supabase.from('eleves').select('id, nom, prenom').eq('statut', 'inscrit').then(({ data }) => setEleves(data ?? []));
  }, [session]);

  async function connexion() {
    setErreur(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErreur(error.message);
    else { setPassword(''); }
  }

  async function deconnexion() { await supabase.auth.signOut(); setEleves([]); }

  if (loading) {
    return <View style={s.center}><ActivityIndicator size="large" /></View>;
  }

  if (!session) {
    return (
      <ScrollView contentContainerStyle={s.center}>
        <StatusBar style="auto" />
        <Text style={s.titre}>MadrassaOS SMS</Text>
        <Text style={s.sousTitre}>Ecole connectee - espace mobile</Text>
        <TextInput style={s.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Mot de passe" secureTextEntry value={password} onChangeText={setPassword} />
        <Pressable style={s.bouton} onPress={connexion} accessibilityRole="button">
          <Text style={s.boutonTexte}>Se connecter</Text>
        </Pressable>
        {erreur ? <Text style={s.erreur}>{erreur}</Text> : null}
      </ScrollView>
    );
  }

  return (
    <View style={s.app}>
      <StatusBar style="light" />
      <View style={s.entete}>
        <Text style={s.enteteTitre}>Mes eleves</Text>
        <Pressable onPress={deconnexion} hitSlop={12} accessibilityRole="button">
          <Text style={s.sortie}>Deconnexion</Text>
        </Pressable>
      </View>
      <FlatList
        data={eleves}
        keyExtractor={(x) => x.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={s.carte}>
            <Text style={s.carteTitre}>{item.nom} {item.prenom}</Text>
            <Text style={s.carteSous}>Presences, notes et messages de l'ecole.</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={s.vide}>Aucun eleve rattache a votre compte.</Text>}
      />
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  app: { flex: 1, backgroundColor: '#F8FAFC' },
  titre: { fontSize: 28, fontWeight: '700', color: '#0F172A' },
  sousTitre: { fontSize: 14, color: '#64748B', marginBottom: 12 },
  input: { width: '100%', maxWidth: 360, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12, backgroundColor: '#fff' },
  bouton: { backgroundColor: '#1E5EFF', borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  boutonTexte: { color: '#fff', fontWeight: '600' },
  erreur: { color: '#DC2626', fontSize: 13 },
  entete: { backgroundColor: '#1E5EFF', paddingTop: 54, paddingBottom: 16, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  enteteTitre: { color: '#fff', fontSize: 18, fontWeight: '700' },
  sortie: { color: '#fff', opacity: 0.9 },
  carte: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 10 },
  carteTitre: { fontSize: 16, fontWeight: '600', color: '#0F172A' },
  carteSous: { fontSize: 13, color: '#64748B', marginTop: 4 },
  vide: { color: '#64748B', textAlign: 'center', marginTop: 24 },
});
