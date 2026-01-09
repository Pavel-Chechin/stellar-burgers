import { describe, it, expect, jest } from '@jest/globals';

Object.defineProperty(global, 'localStorage', {
  value: {
    getItem: jest.fn(() => null),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn()
  }
});

import { rootReducer } from '../services/rootReducer';
import { ingredientsReducer } from '../services/ingredientsSlice';
import feedReducer from '../services/feedSlice';
import burgerConstructorReducer from '../services/burgerConstructorSlice';
import userReducer from '../services/userSlice';

describe('rootReducer', () => {
  it('возвращает начальное состояние для неизвестного экшена', () => {
    const unknownAction = { type: 'UNKNOWN_ACTION' };

    const state = rootReducer(undefined, unknownAction);

    expect(state).toEqual({
      ingredients: ingredientsReducer(undefined, unknownAction),
      feed: feedReducer(undefined, unknownAction),
      burgerConstructor: burgerConstructorReducer(undefined, unknownAction),
      user: userReducer(undefined, unknownAction)
    });
  });
});
