"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Plate, Press, Ripple, configureSound, playSound } from "react-isokit";

const BASE = { x: -10, y: -10, z: 0, w: 68, d: 68, h: 8 };
const DIE = { x: 0, y: 0, z: 8, w: 48, d: 48, h: 48 };

const PIPS: Record<number, Array<[number, number]>> = {
  1: [[24, 24]],
  2: [[14, 14], [34, 34]],
  3: [[14, 14], [24, 24], [34, 34]],
  4: [[14, 14], [34, 14], [14, 34], [34, 34]],
  5: [[14, 14], [34, 14], [24, 24], [14, 34], [34, 34]],
  6: [[14, 12], [34, 12], [14, 24], [34, 24], [14, 36], [34, 36]],
};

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
  const [spin, setSpin] = useState(1);
  const [pressedOnce, setPressedOnce] = useState(false);
  const wasRolling = useRef(false);
  const face = rolling ? spin : (value ?? 1);

  useEffect(() => {
    configureSound({ defaultOn: false, storageKey: "koleso-sansary-sound" });
  }, []);

  useEffect(() => {
    if (!rolling) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setSpin(1 + Math.floor(Math.random() * 6));
    }, 70);
    return () => window.clearInterval(timer);
  }, [rolling]);

  useEffect(() => {
    if (wasRolling.current && !rolling && value) playSound("roll", { count: 4, stagger: 0.06 });
    wasRolling.current = rolling;
  }, [rolling, value]);

  return (
    <div className="iso-die">
      <Plate
        label="Кубик пути. Нажмите кость, чтобы бросить."
        fit={[BASE, DIE, [0, 0, 56]]}
        aspect={1.15}
        theme="dark"
        credit={false}
      >
        <Box {...BASE} r={4} />
        {!pressedOnce && !disabled ? <Ripple x={0} y={0} z={8} w={48} d={48} r={6} /> : null}
        <Press
          label={disabled ? "Сейчас бросок недоступен" : "Бросить кубик"}
          material="paper"
          disabled={disabled}
          data-hot=""
          onPress={() => {
            setPressedOnce(true);
            onRoll();
          }}
        >
          <g>
            <Box
              {...DIE}
              r={5}
              top={
                <>
                  {(PIPS[face] ?? PIPS[1]).map(([x, y]) => (
                    <circle key={`${x}-${y}`} className="ik-fill" cx={x} cy={y} r="3.4" />
                  ))}
                </>
              }
            />
          </g>
        </Press>
      </Plate>
    </div>
  );
}
