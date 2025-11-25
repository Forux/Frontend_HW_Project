import { ApiClient } from '../api/client.js';
import { computeProof } from '../api/security.js';
import type { AppDispatch, RootState, StoreInstance } from '../store/store.js';
import {
  authSuccess,
  requestFailed,
  setCard,
  startRequest,
  logout,
  setView,
  setPinInput,
  setAmountInput,
  setAmountAction,
  clearError,
} from '../store/slices/cardSlice.js';
import type { CardSnapshot, UiView } from '../types/card.js';

const PIN_CARD_MAP: Record<string, string> = {
  '1111': 'card-1',
  '2222': 'card-2',
  '3333': 'card-3',
  '4444': 'card-4',
  '5555': 'card-5',
  '6666': 'card-6',
};

export class ATMController {
  private readonly api: ApiClient;
  private readonly dispatch: AppDispatch;
  private readonly getState: () => RootState;

  constructor(api: ApiClient, store: StoreInstance) {
    this.api = api;
    this.dispatch = store.dispatch;
    this.getState = store.getState;
  }

  async authenticate(pin: string): Promise<void> {
    const cardId = PIN_CARD_MAP[pin];
    if (!cardId) {
      const message = 'WRONG INPUT';
      this.dispatch(requestFailed(message));
      throw new Error(message);
    }
    this.dispatch(startRequest());
    try {
      const challenge = await this.api.authChallenge(cardId);
      const proof = await computeProof(pin, challenge);
      const result = await this.api.authVerify(cardId, proof);
      this.dispatch(
        authSuccess({
          token: result.token,
          card: result.card,
          cardId: result.cardId,
        })
      );
      if (!result.card) {
        await this.fetchAccount();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'WRONG INPUT';
      this.dispatch(requestFailed(message));
      throw error;
    }
  }

  async fetchAccount(): Promise<CardSnapshot> {
    this.dispatch(startRequest());
    const token = this.requireToken();
    const card = await this.api.fetchAccount(token);
    this.dispatch(setCard(card));
    return card;
  }

  async deposit(amount: number): Promise<CardSnapshot> {
    this.dispatch(startRequest());
    const token = this.requireToken();
    const card = await this.api.deposit(token, amount);
    this.dispatch(setCard(card));
    return card;
  }

  async withdraw(amount: number): Promise<CardSnapshot> {
    this.dispatch(startRequest());
    const token = this.requireToken();
    const card = await this.api.withdraw(token, amount);
    this.dispatch(setCard(card));
    return card;
  }

  clearSession(screen: UiView): void {
    this.dispatch(logout());
    this.dispatch(setView(screen));
    this.dispatch(setPinInput(''));
    this.dispatch(setAmountInput(''));
    this.dispatch(setAmountAction(null));
    this.dispatch(clearError());
  }

  private requireToken(): string {
    const stateToken = this.getState().card.token;
    if (!stateToken) {
      throw new Error('Missing auth token');
    }
    return stateToken;
  }
}
