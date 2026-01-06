import { combineReducers } from '@reduxjs/toolkit';
import { ingredientsReducer } from '../services/ingredientsSlice';
import feedReducer from '../services/feedSlice';
import burgerConstructorReducer from './burgerConstructorSlice';
import userReducer from '../services/userSlice';

export const rootReducer = combineReducers({
  ingredients: ingredientsReducer,
  feed: feedReducer,
  burgerConstructor: burgerConstructorReducer,
  user: userReducer
});

export type RootState = ReturnType<typeof rootReducer>;
