import { configureStore } from '@reduxjs/toolkit';
import { cardReducer } from './slices/cardSlice.js';

export const store = configureStore({
  reducer: {
    card: cardReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type StoreInstance = typeof store;
