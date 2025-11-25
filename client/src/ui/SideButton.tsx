import { type ButtonHTMLAttributes, type JSX } from 'react';

type SideButtonDirection = 'left' | 'right';

type SideButtonProps = {
  direction: SideButtonDirection;
  label: string;
  active: boolean;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className' | 'type'>;

export function SideButton({
  direction,
  label,
  active,
  ...buttonProps
}: SideButtonProps): JSX.Element {
  return (
    <div className={`side-button-wrapper ${direction}`}>
      <button
        {...buttonProps}
        className={`side-button ${direction} ${active ? 'active' : ''}`}
        type="button"
        disabled={!active}
        aria-label={label || 'inactive'}
      >
      </button>
      <span className="side-button-gray-line"></span>
      {active && (
        <>
          <span className="side-button-invi-line"></span>
          <span className="side-button-white-line"></span>
          <span className="side-button-label">{label}</span>
        </>
      )}
    </div>
  );
}
