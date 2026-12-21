import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { Alegreya, Yeseva_One } from 'next/font/google';
import { ManuscriptSheet } from '@/components/game/manuscript-sheet';
import './globals.css';
import './overrides.css';
import './skeuo.css';
import './thangka.css';

const body = Alegreya({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  style: ['normal', 'italic'],
  variable: '--font-body',
});

const display = Yeseva_One({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: '400',
  variable: '--font-display',
});

// Same switch as in next.config.ts: on GitHub Pages the site lives in a subfolder.
const base = process.env.GITHUB_PAGES === 'true' ? '/koleso-sansary' : '';
const art = (name: string) => `url(${base}/img/${name}.webp)`;

const artVars = {
  '--tk-img-brocade': art('brocade'),
  '--tk-img-ground': art('thangka_bg'),
  '--tk-img-corner-tl': art('corner-tl'),
  '--tk-img-corner-tr': art('corner-tr'),
  '--tk-img-corner-bl': art('corner-bl'),
  '--tk-img-corner-br': art('corner-br'),
} as CSSProperties;

export const metadata: Metadata = {
  title: 'Колесо сансары',
  description:
    'Игра о перерождении по буддийскому канону: кубик, поля добродетели и омрачений, пять уделов и выход только в человеческой жизни.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='ru' style={artVars} className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className='min-h-full flex flex-col'>
        <ManuscriptSheet>{children}</ManuscriptSheet>
      </body>
    </html>
  );
}
