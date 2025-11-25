import { type JSX } from 'react';
import type { ATMController } from '../../controller/atmController.js';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { setAmountAction, setAmountInput, setView } from '../../store/slices/cardSlice.js';
import { SideButtons } from '../SideButtons.js';
import './screenMenu.css';

type ScreenMenuProps = {
  controller: ATMController;
};

const BUTTONS = {
  left: ['', '', 'Withdraw', 'Deposit'],
  right: ['', 'Exit', 'Balance', 'Re-Enter PIN'],
};

export function ScreenMenu({ controller }: ScreenMenuProps): JSX.Element {
  const dispatch = useAppDispatch();
  const card = useAppSelector((state) => state.card.card);
  const lines = [`Hi ${card?.holderName ?? 'Guest'}!`, 'Please make a choice...'];

  const handleBalance = async (): Promise<void> => {
    await controller.fetchAccount();
    dispatch(setView('balance'));
  };

  const handleButtonClick = (label: string): void => {
    if (!label) return;
    if (label === 'Withdraw') {
      dispatch(setView('amount'));
      dispatch(setAmountAction('withdraw'));
      dispatch(setAmountInput(''));
      return;
    }
    if (label === 'Deposit') {
      dispatch(setView('amount'));
      dispatch(setAmountAction('deposit'));
      dispatch(setAmountInput(''));
      return;
    }
    if (label === 'Balance') {
      handleBalance();
      return;
    }
    if (label === 'Re-Enter PIN') {
      controller.clearSession('pin');
      return;
    }
    if (label === 'Exit') {
      controller.clearSession('welcome');
    }
  };

  return (
    <>
      <div className="screen-inner">
        <div className="screen-menu">
          {lines.map((line) => (
            <div key={line} className="screen-menu-line">
              {line}
            </div>
          ))}
        </div>
      </div>
      <SideButtons buttonSets={BUTTONS} onClick={handleButtonClick} />
    </>
  );
}
