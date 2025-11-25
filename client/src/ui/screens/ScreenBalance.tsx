import { type JSX } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { setView } from '../../store/slices/cardSlice.js';
import { SideButtons } from '../SideButtons.js';
import './screenBalance.css';

const BUTTONS = {
  left: ['', '', '', ''],
  right: ['', '', '', 'Back'],
};

export function ScreenBalance(): JSX.Element {
  const dispatch = useAppDispatch();
  const card = useAppSelector((state) => state.card.card);

  const handleButtonClick = (label: string): void => {
    if (label !== 'Back') return;
    dispatch(setView('menu'));
  };

  const message = card ? `Balance: $${card.balance.toFixed(2)}` : 'Balance unavailable';

  return (
    <>
      <div className="screen-inner">
        <div className="screen-balance">
          <div className="screen-balance-line">{message}</div>
        </div>
      </div>
      <SideButtons buttonSets={BUTTONS} onClick={handleButtonClick} />
    </>
  );
}
