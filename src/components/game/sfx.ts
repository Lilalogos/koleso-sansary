export type SfxMaterial = 'paper' | 'bone' | 'bronze';

export function emitSfx(material: SfxMaterial, action: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('samsara:sfx', { detail: { material, action } }));
}
