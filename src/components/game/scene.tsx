import type { Realm } from "@/lib/game/types";

export function Scene({ realm }: { realm: Realm }) {
  return (
    <figure className="scene">
      <div
        className="scene-image"
        role="img"
        aria-label={`Удел: ${realm.name}. Современная стилизация.`}
        style={{ backgroundImage: `url(realms/${realm.id}.webp)` }}
      />
      <figcaption className="scene-caption">{realm.simile}</figcaption>
    </figure>
  );
}
