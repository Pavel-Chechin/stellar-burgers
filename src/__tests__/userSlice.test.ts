import reducer, {
  userLogin,
  userFetch,
  userRegistration,
  userLogout,
  userUpdate,
  clearAuthError,
  AuthState
} from '../services/userSlice';
import { TUser } from '../../src/utils/types';
import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import * as cookieUtils from '../../src/utils/cookie';

describe('userSlice', () => {
  const initialState: AuthState = {
    currentUser: null,
    isLoading: false,
    authError: null,
    isAuthenticated: false
  };

  const mockUser: TUser = {
    name: 'Pavel',
    email: 'pavel@example.com'
  };

  beforeAll(() => {
    Object.defineProperty(global, 'localStorage', {
      value: {
        getItem: jest.fn(),
        setItem: jest.fn(),
        removeItem: jest.fn(),
        clear: jest.fn()
      },
      writable: true
    });

    jest.spyOn(cookieUtils, 'setCookie').mockImplementation(() => {});
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('должен возвращать начальное состояние', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('должен очищать ошибку при clearAuthError', () => {
    const stateWithError: AuthState = {
      ...initialState,
      authError: 'Какая-то ошибка авторизации'
    };

    const newState = reducer(stateWithError, clearAuthError());
    expect(newState.authError).toBeNull();
  });

  it('должен отработать userLogin.pending', () => {
    const state = reducer(initialState, { type: userLogin.pending.type });
    expect(state.isLoading).toBe(true);
    expect(state.authError).toBeNull();
  });

  it('должен отработать userLogin.fulfilled', () => {
    const state = reducer(initialState, {
      type: userLogin.fulfilled.type,
      payload: mockUser
    });
    expect(state.isLoading).toBe(false);
    expect(state.currentUser).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it('должен отработать userLogin.rejected', () => {
    const state = reducer(initialState, {
      type: userLogin.rejected.type,
      error: { name: 'Error', message: 'Ошибка авторизации' }
    });
    expect(state.isLoading).toBe(false);
    expect(state.authError).toBe('Ошибка авторизации');
  });

  it('должен отработать userFetch.pending', () => {
    const state = reducer(initialState, { type: userFetch.pending.type });
    expect(state.isLoading).toBe(true);
    expect(state.authError).toBeNull();
  });

  it('должен отработать userFetch.fulfilled', () => {
    const state = reducer(initialState, {
      type: userFetch.fulfilled.type,
      payload: mockUser
    });
    expect(state.isLoading).toBe(false);
    expect(state.currentUser).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it('должен отработать userFetch.rejected', () => {
    const state = reducer(initialState, { type: userFetch.rejected.type });
    expect(state.isLoading).toBe(false);
    expect(state.isAuthenticated).toBe(false);
  });

  it('должен отработать userRegistration.fulfilled', () => {
    const state = reducer(initialState, {
      type: userRegistration.fulfilled.type,
      payload: mockUser
    });
    expect(state.isLoading).toBe(false);
    expect(state.currentUser).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it('должен отработать userLogout.fulfilled', () => {
    const stateBefore = {
      ...initialState,
      currentUser: mockUser,
      isAuthenticated: true
    };

    const state = reducer(stateBefore, { type: userLogout.fulfilled.type });
    expect(state).toEqual(initialState);
  });

  it('должен отработать userLogout.rejected', () => {
    const state = reducer(initialState, {
      type: userLogout.rejected.type,
      error: { name: 'Error', message: 'Logout error' }
    });
    expect(state.authError).toBe('Logout error');
  });

  it('должен отработать userUpdate.pending', () => {
    const state = reducer(initialState, { type: userUpdate.pending.type });
    expect(state.isLoading).toBe(true);
    expect(state.authError).toBeNull();
  });

  it('должен отработать userUpdate.fulfilled', () => {
    const updatedUser: TUser = {
      name: 'Updated User',
      email: 'updateduser@example.com'
    };
    const stateBefore = {
      ...initialState,
      user: { name: 'Old User', email: 'olduser@example.com' }
    };
    const state = reducer(stateBefore, {
      type: userUpdate.fulfilled.type,
      payload: updatedUser
    });
    expect(state.currentUser).toEqual(updatedUser);
    expect(state.isLoading).toBe(false);
    expect(state.isAuthenticated).toBe(false);
  });

  it('должен отработать userUpdate.rejected', () => {
    const stateBefore = {
      ...initialState,
      user: { name: 'Old User', email: 'olduser@example.com' }
    };
    const state = reducer(stateBefore, {
      type: userUpdate.rejected.type,
      error: { name: 'Error', message: 'Update error' }
    });
    expect(state.authError).toBe('Update error');
    expect(state.isLoading).toBe(false);
  });
});
