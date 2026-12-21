import type { Metadata } from 'next';
import { Cormorant_Garamond, Noto_Serif } from 'next/font/google';
import { ManuscriptSheet } from '@/components/game/manuscript-sheet';
import './globals.css';
import './overrides.css';
import './skeuo.css';

const body = Noto_Serif({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  style: ['normal', 'italic'],
  variable: '--font-body',
});

const display = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'Колесо сансары',
  description:
    'Игра о перерождении по буддийскому канону: кубик, поля добродетели и омрачений, пять уделов и выход только в человеческой жизни.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ru' className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className='min-h-full flex flex-col'>
        <ManuscriptSheet>{children}</ManuscriptSheet>
      </body>
    </html>
  );
}
