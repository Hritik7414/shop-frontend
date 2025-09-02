import { configureStore } from '@reduxjs/toolkit';
import kanbanReducer from './kanbanSlice';

export function makeStore() {
  return configureStore({
    reducer: {
      kanban: kanbanReducer,
    },
    devTools: process.env.NODE_ENV !== 'production',
  });
}

export const store = makeStore();


