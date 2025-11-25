import { seedState } from './data/state.js';

type State = typeof seedState;
type Card = State['cards'][number];

const inMemoryState: State = seedState;

export type BalanceChangeType = 'deposit' | 'withdrawal';

export interface BalanceChange {
  cardId: Card['id'];
  amount: number;
  type: BalanceChangeType;
}

export async function getCardAuthData(cardId: Card['id']): Promise<{
  cardId: Card['id']
  pinSalt: Card['pinSalt']
  pinHash: Card['pinHash']
} | null> {
  const card = inMemoryState.cards.find((entry) => entry.id === cardId);
  if (!card) return null;
  return {
    cardId: card.id,
    pinSalt: card.pinSalt,
    pinHash: card.pinHash,
  };
}

export async function getCardSnapshot(cardId: Card['id']): Promise<Card | null> {
  const card = inMemoryState.cards.find((entry) => entry.id === cardId);
  return card ? { ...card } : null;
}

export async function listCardSnapshots(): Promise<Card[]> {
  return inMemoryState.cards.map((card) => ({ ...card }));
}

export async function applyBalanceChange(change: BalanceChange): Promise<Card> {
  const card = inMemoryState.cards.find((entry) => entry.id === change.cardId);
  if (!card) {
    throw new Error(`Card not found: ${change.cardId}`);
  }

  if (change.amount <= 0) {
    throw new Error('Amount must be positive');
  }

  if (change.type === 'withdrawal' && change.amount > card.balance) {
    throw new Error('Insufficient funds');
  }

  const newBalance =
    change.type === 'deposit' ? card.balance + change.amount : card.balance - change.amount;

  card.balance = Number(newBalance.toFixed(2));
  return { ...card };
}
