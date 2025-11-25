import type { JSX } from 'react';
import type { CardSnapshot } from '../types/card.js';

type Brand = CardSnapshot['cardNetwork'];

const SPRITE_URL = '/assets/creditcard_sprite.png';
const ICON_HEIGHT = 19;
const ICON_ACTIVE_SHIFT = 24;
const SPRITE_SCALE_ACTIVE = 2;
const SPRITE_SCALE_PASSIVE = 2;
const SPRITE_SHEET_WIDTH = 237;
const SPRITE_SHEET_HEIGHT = 42;

const POSITIONS: Record<Brand, { x: number; width: number }> = {
  star: { x: 0, width: 28 },
  pulse: { x: 38, width: 43 },
  maestro: { x: 91, width: 30 },
  mastercard: { x: 131, width: 30 },
  plus: { x: 171, width: 30 },
  visa: { x: 211, width: 30 },
};

interface Props {
  brand: Brand;
  active?: boolean;
}

export function CardBrandIcon({ brand, active = false }: Props): JSX.Element {
  const sprite = POSITIONS[brand];
  const y = active ? -1 : -ICON_ACTIVE_SHIFT;
  const scale = active ? SPRITE_SCALE_ACTIVE : SPRITE_SCALE_PASSIVE;
  return (
    <span
      aria-label={brand}
      style={{
        display: 'inline-block',
        width: `${sprite.width * scale}px`,
        height: `${ICON_HEIGHT * scale}px`,
        backgroundImage: `url(${SPRITE_URL})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${SPRITE_SHEET_WIDTH * scale}px ${SPRITE_SHEET_HEIGHT * scale}px`,
        backgroundPosition: `-${sprite.x * scale}px ${y * scale}px`,
        verticalAlign: 'middle',
      }}
    />
  );
}
