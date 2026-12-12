import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/marck-script/cyrillic-400.css';
import './style.css';

export const metadata: Metadata = {
  title: 'Christmas Miracle · Новогоднее чудо',
  description: 'Личный новогодний подарок с письмом, играми и секретами.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
