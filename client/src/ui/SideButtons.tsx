import { type JSX } from 'react';
import { SideButton } from './SideButton.js';
import './sideButtons.css';

type ButtonSets = {
  left: readonly string[];
  right: readonly string[];
};

type SideButtonsProps = {
  buttonSets: ButtonSets;
  onMouseDown?: () => void;
  onClick: (label: string) => void;
};

export function SideButtons({ buttonSets, onMouseDown, onClick }: SideButtonsProps): JSX.Element {
  return (
    <>
      <div className="buttons left">
        {buttonSets.left.map((label, idx) => (
          <SideButton
            key={`left-${idx}`}
            direction="left"
            label={label}
            active={label !== ''}
            onMouseDown={onMouseDown}
            onClick={() => onClick(label)}
          />
        ))}
      </div>
      <div className="buttons right">
        {buttonSets.right.map((label, idx) => (
          <SideButton
            key={`right-${idx}`}
            direction="right"
            label={label}
            active={label !== ''}
            onMouseDown={onMouseDown}
            onClick={() => onClick(label)}
          />
        ))}
      </div>
    </>
  );
}
