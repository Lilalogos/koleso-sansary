'use client';

import { useEffect, useRef } from 'react';
import { emitSfx } from '@/components/game/sfx';

const PIPS: Record<number, Array<[number, number]>> = {
  1: [[32, 32]],
  2: [
    [20, 20],
    [44, 44],
  ],
  3: [
    [20, 20],
    [32, 32],
    [44, 44],
  ],
  4: [
    [20, 20],
    [44, 20],
    [20, 44],
    [44, 44],
  ],
  5: [
    [20, 20],
    [44, 20],
    [32, 32],
    [20, 44],
    [44, 44],
  ],
  6: [
    [20, 18],
    [44, 18],
    [20, 32],
    [44, 32],
    [20, 46],
    [44, 46],
  ],
};

const BODY =
  'M12 8 H50 C56 8, 58 12, 57 18 L54 50 C53 56, 48 58, 42 57 L16 55 C10 54, 7 50, 8 44 L10 16 C10 11, 11 8, 12 8 Z';

export function IsoDie({
  value,
  rolling,
  disabled,
  onRoll,
}: {
  value: number | null;
  rolling: boolean;
  disabled: boolean;
  onRoll: () => void;
}) {
  const face = value ?? 1;
  const dieRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const die = dieRef.current;
    if (!die || !rolling) return;
    emitSfx('bone', 'roll');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      emitSfx('bone', 'land');
      return;
    }
    die.classList.remove('iso-die-tumbling');
    void die.offsetWidth;
    die.classList.add('iso-die-tumbling');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      die.classList.remove('iso-die-tumbling');
      emitSfx('bone', 'land');
    }, 1100);
  }, [rolling]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      ref={dieRef}
      type='button'
      className='iso-die'
      disabled={disabled}
      onClick={onRoll}
      aria-label={disabled ? 'Сейчас бросок недоступен' : 'Бросить кубик'}
    >
      <svg viewBox='0 0 72 72' aria-hidden='true'>
        <defs>
          <linearGradient id='die-bone' x1='0' y1='0' x2='1' y2='1'>
            <stop offset='0' stopColor='#f7eed8' />
            <stop offset='0.55' stopColor='#ece0c4' />
            <stop offset='1' stopColor='#cdbb93' />
          </linearGradient>
          <radialGradient id='die-pip' cx='0.35' cy='0.3' r='0.8'>
            <stop offset='0' stopColor='#6d1814' />
            <stop offset='1' stopColor='#b23a30' />
          </radialGradient>
        </defs>
        <ellipse className='iso-die-shadow' cx='39' cy='63' rx='25' ry='5' fill='#1c1712' opacity='0.4' />
        <g className='iso-die-body'>
          <path d={BODY} transform='translate(4 5)' fill='#a8946a' stroke='#6f5f3f' strokeWidth='1' />
          <path d={BODY} fill='url(#die-bone)' stroke='#8d7a52' strokeWidth='1.2' />
          <path d='M14 13 H46' fill='none' stroke='#fff6df' strokeWidth='1.4' strokeLinecap='round' opacity='0.8' />
          {(PIPS[face] ?? PIPS[1]).map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x + 0.7} cy={y + 0.7} r='4.2' fill='#fff6df' opacity='0.6' />
              <circle cx={x} cy={y} r='4.2' fill='url(#die-pip)' />
            </g>
          ))}
        </g>
      </svg>
    </button>
  );
}
