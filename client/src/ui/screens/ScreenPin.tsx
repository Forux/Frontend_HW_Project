import { useEffect, useRef, type JSX } from 'react';
import type { ATMController } from '../../controller/atmController.js';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { store } from '../../store/store.js';
import { clearError, setErrorLines, setPinInput, setView } from '../../store/slices/cardSlice.js';
import { SideButtons } from '../SideButtons.js';
import './screenPin.css';

type ScreenPinProps = {
  controller: ATMController;
};

const BUTTONS = {
  left: ['', '', '', ''],
  right: ['', '', 'Back', 'OK'],
};

export function ScreenPin({ controller }: ScreenPinProps): JSX.Element {
  const dispatch = useAppDispatch();
  const pinInput = useAppSelector((state) => state.card.pinInput);
  const errorLines = useAppSelector((state) => state.card.errorLines);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const skipRefocus = useRef(false);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handlePinChange = (value: string): void => {
    dispatch(setPinInput(value.replace(/[^0-9]/g, '').slice(0, 4)));
  };

  // When input loses focus, refocus it unless skipRefocus is set
  // This allows buttons to be clicked without losing focus
  const handleInputBlur = (): void => {
    setTimeout(() => {
      const state = store.getState().card;
      if (!skipRefocus.current && state.uiView === 'pin') {
        inputRef.current?.focus();
      }
      skipRefocus.current = false;
    }, 0);
  };

  const handleButtonMouseDown = (): void => {
    skipRefocus.current = true;
  };

  const handleLogin = async (): Promise<void> => {
    if (!pinInput || pinInput.length < 4) {
      dispatch(setErrorLines(['PIN MUST BE 4 DIGITS']));
      skipRefocus.current = false;
      inputRef.current?.focus();
      return;
    }
    try {
      await controller.authenticate(pinInput.trim());
      dispatch(setPinInput(''));
      dispatch(setView('menu'));
      dispatch(clearError());
    } catch {
      dispatch(setPinInput(''));
      dispatch(setView('pin'));
      skipRefocus.current = false;
      inputRef.current?.focus();
    }
  };

  const handleButtonClick = (label: string): void => {
    if (!label) return;
    skipRefocus.current = false;
    if (label === 'Back') {
      dispatch(setView('welcome'));
      dispatch(setPinInput(''));
      dispatch(clearError());
      return;
    }
    if (label === 'OK') {
      void handleLogin();
    }
  };

  return (
    <>
      <div className="screen-inner">
        <div className="screen-pin">
          <div className="screen-pin-inline-input">
            <span className="screen-pin-label">PIN:</span>
            <input
              className="screen-pin-input"
              ref={inputRef}
              value={pinInput}
              onChange={(e) => handlePinChange(e.target.value)}
              maxLength={4}
              aria-label="PIN input"
              inputMode="numeric"
              type="password"
              autoFocus
              onBlur={handleInputBlur}
            />
          </div>
          {errorLines?.map((line) => (
            <div key={line} className="screen-pin-error">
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
