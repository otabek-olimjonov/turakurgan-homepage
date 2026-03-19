import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import AppRouter from '@/router';
import { useAuth } from '@/hooks/useAuth';

export default function App() {
  const { i18n } = useTranslation();
  useAuth(); // initialise Supabase session listener

  // Keep <html lang="..."> in sync with the active language
  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return <AppRouter />;
}
