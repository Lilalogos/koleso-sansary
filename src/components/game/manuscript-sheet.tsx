'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { emitSfx } from '@/components/game/sfx';
import { readSave, serverState, subscribe } from '@/components/game/store';

export function ManuscriptSheet({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, readSave, serverState);
  const sheetRef = useRef<HTMLDivElement>(null);
  const realm = state.phase === 'title' ? undefined : state.realm;
  const previousRealm = useRef(realm);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || !realm || previousRealm.current === realm) {
      previousRealm.current = realm;
      return;
    }
    previousRealm.current = realm;
    emitSfx('paper', 'turn');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sheet.classList.remove('leaf-turning');
    void sheet.offsetWidth;
    sheet.classList.add('leaf-turning');
    const timer = window.setTimeout(() => sheet.classList.remove('leaf-turning'), 560);
    return () => window.clearTimeout(timer);
  }, [realm]);

  useEffect(() => {
    function onPress(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-slot=button]')) emitSfx('bronze', 'press');
    }
    document.addEventListener('pointerdown', onPress);
    return () => document.removeEventListener('pointerdown', onPress);
  }, []);

  return (
    <div className='leaf-frame' data-realm={realm}>
      <svg className='skeuo-defs' width='0' height='0' aria-hidden='true' focusable='false'>
        <filter id='deckle'>
          <feTurbulence type='fractalNoise' baseFrequency='0.04' numOctaves='3' seed='11' result='n' />
          <feDisplacementMap in='SourceGraphic' in2='n' scale='6' xChannelSelector='R' yChannelSelector='G' />
        </filter>
      </svg>
      <div
        ref={sheetRef}
        className='manuscript-sheet flex min-h-[calc(100%-1.8rem)] flex-1 flex-col'
        data-realm={realm}
        data-phase={state.phase}
      >
        <div className='sheet-shadow' aria-hidden='true'>
          <div className='sheet-ground' />
        </div>
        {children}
      </div>
    </div>
  );
}
