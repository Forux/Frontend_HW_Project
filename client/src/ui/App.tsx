import { useMemo, type JSX } from 'react';
import { ApiClient } from '../api/client.js';
import { ATMController } from '../controller/atmController.js';
import { useAppSelector } from '../store/hooks.js';
import { store } from '../store/store.js';
import { CardBrandIcon } from './CardBrandIcon.js';
import { ScreenBalance } from './screens/ScreenBalance.js';
import { ScreenAmount } from './screens/ScreenAmount.js';
import { ScreenMenu } from './screens/ScreenMenu.js';
import { ScreenPin } from './screens/ScreenPin.js';
import { ScreenWelcome } from './screens/ScreenWelcome.js';
import './app.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export function App(): JSX.Element {
  const cardState = useAppSelector((state) => state.card);

  const controller = useMemo(() => {
    const client = new ApiClient({ baseUrl: API_BASE_URL });
    return new ATMController(client, store);
  }, []);

  const brands = ['star', 'pulse', 'maestro', 'mastercard', 'plus', 'visa'] as const;

  const screenContent = (() => {
    if (cardState.uiView === 'pin') {
      return <ScreenPin controller={controller} />;
    }
    if (cardState.uiView === 'amount') {
      return <ScreenAmount controller={controller} />;
    }
    if (cardState.uiView === 'welcome') {
      return <ScreenWelcome />;
    }
    if (cardState.uiView === 'balance') {
      return <ScreenBalance />;
    }
    return <ScreenMenu controller={controller} />;
  })();

  return (
    <div className="page">
      <div className="atm-frame">
        <div className="atm-header">
          <img src="/assets/atm_sign.png" alt="" className="atm-head-image" />
          <img src="/assets/graffiti.png" alt="" className="atm-head-graffiti" />
        </div>

        <div className="atm-body">
          <div className="brand-row">
            {brands.map((brand) => (
              <CardBrandIcon key={brand} brand={brand} active={cardState.card?.cardNetwork === brand} />
            ))}
          </div>

          <div className="screen">
            {screenContent}
          </div>

          <img src="/assets/sticker_graf.png" alt="" className="bottom-graffiti" />
          <img src="/assets/systems.png" alt="" className="bottom-systems" />

        </div>
      </div>
    </div>
  );
}
