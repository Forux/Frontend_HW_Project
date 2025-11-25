export type UiView = 'welcome' | 'pin' | 'menu' | 'amount' | 'balance';
export type AmountAction = 'deposit' | 'withdraw' | null;

export interface CardSnapshot {
  id: string;
  holderName: string;
  cardNetwork: 'star' | 'pulse' | 'maestro' | 'mastercard' | 'plus' | 'visa';
  currency: 'USD';
  balance: number;
}

export interface CardState {
  token: string | null;
  card: CardSnapshot | null;
  error: string | null;
  errorLines: string[] | null;
  uiView: UiView;
  pinInput: string;
  amountInput: string;
  amountAction: AmountAction;
}
