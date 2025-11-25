import { useEffect, useRef, type JSX } from 'react';
import type { ATMController } from '../../controller/atmController.js';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { store } from '../../store/store.js';
import {
  clearError,
  requestFailed,
  setAmountAction,
  setAmountInput,
  setErrorLines,
  setView,
} from '../../store/slices/cardSlice.js';
import { SideButtons } from '../SideButtons.js';
import './screenAmount.css';

type ScreenAmountProps = {
  controller: ATMController;
};

const BUTTONS = {
  left: ['', '', '', ''],
  right: ['', '', 'Back', 'OK'],
};

export function ScreenAmount({ controller }: ScreenAmountProps): JSX.Element {
  const dispatch = useAppDispatch();
  const amountInput = useAppSelector((state) => state.card.amountInput);
  const amountAction = useAppSelector((state) => state.card.amountAction);
  const errorLines = useAppSelector((state) => state.card.errorLines);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const skipRefocus = useRef(false);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleAmountChange = (value: string): void => {
    dispatch(setAmountInput(value.replace(/[^0-9]/g, '').slice(0, 6)));
  };

  // When input loses focus, refocus it unless skipRefocus is set
  // This allows buttons to be clicked without losing focus
  const handleInputBlur = (): void => {
    setTimeout(() => {
      const state = store.getState().card;
      if (!skipRefocus.current && state.uiView === 'amount') {
        inputRef.current?.focus();
      }
      skipRefocus.current = false;
    }, 0);
  };

  const handleButtonMouseDown = (): void => {
    skipRefocus.current = true;
  };

  const handleAmountOk = async (): Promise<void> => {
    if (!amountAction) {
      dispatch(setView('menu'));
      return;
    }
    const value = Number(amountInput);
    if (!Number.isFinite(value) || value <= 0) {
      dispatch(setErrorLines(['Enter amount']));
      skipRefocus.current = false;
      inputRef.current?.focus();
      return;
    }
    try {
      if (amountAction === 'withdraw') {
        await controller.withdraw(value);
      } else {
        await controller.deposit(value);
      }
      dispatch(setAmountAction(null));
      dispatch(setAmountInput(''));
      dispatch(clearError());
      dispatch(setView('balance'));
    } catch (error) {
      dispatch(setAmountAction(amountAction));
      dispatch(setView('amount'));
      dispatch(requestFailed(error instanceof Error ? error.message : 'WRONG INPUT'));
      skipRefocus.current = false;
      inputRef.current?.focus();
    }
  };

  const handleButtonClick = (label: string): void => {
    if (!label) return;
    skipRefocus.current = false;
    if (label === 'Back') {
      dispatch(setView('menu'));
      dispatch(setAmountAction(null));
      dispatch(setAmountInput(''));
      dispatch(clearError());
      return;
    }
    if (label === 'OK') {
      void handleAmountOk();
    }
  };

  return (
    <>
      <div className="screen-inner">
        <div className="screen-amount">
          <div className="screen-amount-inline-input">
            <div className="screen-amount-label">
              {amountAction === "withdraw" ? "Withdraw" : "Deposit"} amount:
            </div>
            <input
              className="screen-amount-input"
              ref={inputRef}
              value={amountInput}
              onChange={(e) => handleAmountChange(e.target.value)}
              aria-label="Amount input"
              inputMode="numeric"
              autoFocus
              onBlur={handleInputBlur}
            />
          </div>
          {errorLines?.map((line) => (
            <div key={line} className="screen-amount-error">
              {line}
            </div>
          ))}
        </div>
      </div>
      <SideButtons
        buttonSets={BUTTONS}
        onMouseDown={handleButtonMouseDown}
        onClick={handleButtonClick}
      />
    </>
  );
}
