import { type JSX } from 'react';
import { setView } from '../../store/slices/cardSlice.js';
import { useAppDispatch } from '../../store/hooks.js';
import { SideButtons } from '../SideButtons.js';
import './screenWelcome.css';

const BUTTONS = {
  left: ['', '', '', ''],
  right: ['', '', '', 'Enter PIN'],
};

export function ScreenWelcome(): JSX.Element {
  const lines = ['Welcome to the', 'ATM'];
  const dispatch = useAppDispatch();

  const handleButtonClick = (label: string): void => {
    if (label !== 'Enter PIN') return;
    dispatch(setView('pin'));
  };

  return (
    <>
      <div className="screen-inner">
        <div className="screen-welcome">
          {lines.map((line) => (
            <div key={line} className="screen-welcome-line">
              {line}
            </div>
          ))}
        </div>
      </div>
      <SideButtons buttonSets={BUTTONS} onClick={handleButtonClick} />
    </>
  );
}
