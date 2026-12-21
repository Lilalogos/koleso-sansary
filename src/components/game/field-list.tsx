import { LIBERATION } from "@/lib/game/engine";
import type { Field, FieldKind, GameState } from "@/lib/game/types";

export const KIND_LABEL: Record<FieldKind, string> = {
  birth: "рождение",
  virtue: "добродетель",
  vice: "проступок",
  passion: "страсть",
  worldly: "мирское",
  practice: "практика",
  gate: "порог",
  death: "смерть",
};

export function FieldList({
  fields,
  position,
}: {
  fields: Field[];
  position: number;
}) {
  return (
    <ol className="pothi-cord" key={position}>
      {fields.map((item, index) => {
        const here = index === position;
        return (
          <li key={item.id} className={`pothi ${here ? "pothi-current" : ""}`}>
            <span className="pothi-hole" aria-hidden="true" />
            <div>
              <p className="text-[11px] text-muted-foreground">
                {index + 1} · {KIND_LABEL[item.kind]}
              </p>
              <p className="text-sm leading-5">{item.name}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function PathLedger({
  state,
  gaps,
}: {
  state: GameState;
  gaps: string[];
}) {
  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <div className="chronicle">
        <h2 className="text-xl">Летопись</h2>
        {state.log.length === 0 ? (
          <p className="ink-line mt-3 text-sm">Пока нет записей.</p>
        ) : (
          <ul className="mt-3">
            {state.log.map((entry, index) => (
              <li
                key={`${entry.id}-${index}`}
                className={`ink-line ${index === 0 ? "ink-line-new" : ""}`}
              >
                {entry.text}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="paper-card p-4">
        <h2 className="text-xl">Условия выхода</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Только человеческое рождение, у порога, если услышана Дхамма, взгляд правильный, приняты
          пять правил, мудрость не ниже {LIBERATION.insight}, и заслуга не меньше омрачения.
        </p>
        {state.realm === "human" ? (
          gaps.length === 0 ? (
            <p className="mt-3 text-sm text-primary">Условия уже собраны. Дойдите до порога.</p>
          ) : (
            <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
              {gaps.map((gap) => (
                <li key={gap}>{gap}</li>
              ))}
            </ul>
          )
        ) : (
          <p className="mt-3 text-sm text-primary">
            Текущее рождение не человеческое. Сначала должно возникнуть человеческое рождение.
          </p>
        )}
      </div>
    </section>
  );
}
