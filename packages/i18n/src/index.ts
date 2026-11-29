/** Dictionnaire FR / AR (RTL) / EN. Extensible par module. */
export type Locale = 'fr' | 'ar' | 'en';
export const LOCALES: { code: Locale; label: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'en', label: 'English', dir: 'ltr' },
];

type Dict = Record<string, string>;

const fr: Dict = {
  'app.name': 'SMS PRO',
  'nav.dashboard': 'Tableau de bord',
  'nav.students': 'Élèves',
  'nav.classes': 'Classes',
  'nav.timetable': 'Emploi du temps',
  'nav.attendance': 'Présences',
  'nav.grades': 'Notes & bulletins',
  'nav.finance': 'Finance scolaire',
  'nav.admissions': 'Admissions',
  'nav.communication': 'Communication',
  'nav.settings': 'Paramètres',
  'nav.platform': 'Plateforme (Super Admin)',
  'auth.login': 'Connexion',
  'auth.email': 'Adresse e-mail',
  'auth.password': 'Mot de passe',
  'auth.logout': 'Déconnexion',
  'common.search': 'Rechercher',
  'common.save': 'Enregistrer',
  'common.cancel': 'Annuler',
  'common.publish': 'Publier',
  'common.schoolYear': 'Année scolaire active',
  'dash.welcome': 'Bienvenue',
  'dash.students': 'Effectif élèves',
  'dash.attendanceRate': 'Taux de présence',
  'dash.revenue': 'Encaissements du mois',
  'dash.overdue': 'Impayés',
};

const en: Dict = {
  'app.name': 'SMS PRO',
  'nav.dashboard': 'Dashboard',
  'nav.students': 'Students',
  'nav.classes': 'Classes',
  'nav.timetable': 'Timetable',
  'nav.attendance': 'Attendance',
  'nav.grades': 'Grades & reports',
  'nav.finance': 'School finance',
  'nav.admissions': 'Admissions',
  'nav.communication': 'Communication',
  'nav.settings': 'Settings',
  'nav.platform': 'Platform (Super Admin)',
  'auth.login': 'Sign in',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.logout': 'Sign out',
  'common.search': 'Search',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.publish': 'Publish',
  'common.schoolYear': 'Active school year',
  'dash.welcome': 'Welcome',
  'dash.students': 'Students enrolled',
  'dash.attendanceRate': 'Attendance rate',
  'dash.revenue': 'Collected this month',
  'dash.overdue': 'Overdue',
};

const ar: Dict = {
  'app.name': 'نظام إدارة المدارس',
  'nav.dashboard': 'لوحة القيادة',
  'nav.students': 'التلاميذ',
  'nav.classes': 'الأقسام',
  'nav.timetable': 'جدول الحصص',
  'nav.attendance': 'الحضور',
  'nav.grades': 'النقاط والبيانات',
  'nav.finance': 'المالية المدرسية',
  'nav.admissions': 'التسجيلات',
  'nav.communication': 'التواصل',
  'nav.settings': 'الإعدادات',
  'nav.platform': 'المنصة (المشرف العام)',
  'auth.login': 'تسجيل الدخول',
  'auth.email': 'البريد الإلكتروني',
  'auth.password': 'كلمة المرور',
  'auth.logout': 'تسجيل الخروج',
  'common.search': 'بحث',
  'common.save': 'حفظ',
  'common.cancel': 'إلغاء',
  'common.publish': 'نشر',
  'common.schoolYear': 'السنة الدراسية النشطة',
  'dash.welcome': 'مرحبا',
  'dash.students': 'عدد التلاميذ',
  'dash.attendanceRate': 'نسبة الحضور',
  'dash.revenue': 'تحصيلات الشهر',
  'dash.overdue': 'متأخرات',
};

const DICTS: Record<Locale, Dict> = { fr, ar, en };

export function translate(locale: Locale, key: string): string {
  return DICTS[locale]?.[key] ?? DICTS.fr[key] ?? key;
}

export function dirOf(locale: Locale): 'ltr' | 'rtl' {
  return LOCALES.find((l) => l.code === locale)?.dir ?? 'ltr';
}

export function makeT(locale: Locale) {
  return (key: string) => translate(locale, key);
}
