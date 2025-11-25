import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CardState, CardSnapshot, UiView, AmountAction } from '../../types/card.js';

const initialState: CardState = {
  token: null,
  card: null,
  error: null,
  errorLines: null,
  uiView: 'welcome',
  pinInput: '',
  amountInput: '',
  amountAction: null,
};

const cardSlice = createSlice({
  name: 'card',
  initialState,
  reducers: {
    startRequest(state) {
      state.error = null;
      state.errorLines = null;
    },
    requestFailed(state, action: PayloadAction<string>) {
      state.error = action.payload;
      state.errorLines = [action.payload];
    },
    clearError(state) {
      state.error = null;
      state.errorLines = null;
    },
    authSuccess(
      state,
      action: PayloadAction<{
        token: string;
        card: CardSnapshot | null;
        cardId: string;
      }>
    ) {
      state.token = action.payload.token;
      state.card = action.payload.card;
    },
    setCard(state, action: PayloadAction<CardSnapshot>) {
      state.card = action.payload;
    },
    logout(state) {
      state.token = null;
      state.card = null;
      state.error = null;
      state.uiView = 'welcome';
      state.pinInput = '';
      state.amountInput = '';
      state.amountAction = null;
      state.errorLines = null;
    },
    setView(state, action: PayloadAction<UiView>) {
      state.uiView = action.payload;
    },
    setPinInput(state, action: PayloadAction<string>) {
      state.pinInput = action.payload;
    },
    setAmountInput(state, action: PayloadAction<string>) {
      state.amountInput = action.payload;
    },
    setAmountAction(state, action: PayloadAction<AmountAction>) {
      state.amountAction = action.payload;
    },
    setErrorLines(state, action: PayloadAction<string[] | null>) {
      state.errorLines = action.payload;
    },
  },
});

export const {
  startRequest,
  requestFailed,
  clearError,
  authSuccess,
  setCard,
  logout,
  setView,
  setPinInput,
  setAmountInput,
  setAmountAction,
  setErrorLines,
} = cardSlice.actions;
export const cardReducer = cardSlice.reducer;
