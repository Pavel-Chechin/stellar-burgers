import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  loginUserApi,
  registerUserApi,
  getUserApi,
  updateUserApi,
  logoutApi
} from '../utils/burger-api';
import { TUser } from '../utils/types';
import { setCookie } from '../utils/cookie';

export interface AuthState {
  currentUser: TUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
}

const initialAuthState: AuthState = {
  currentUser: null,
  isAuthenticated: false,
  isLoading: false,
  authError: null
};

// Thunk: вход в систему
export const userLogin = createAsyncThunk(
  'user/login',
  async (
    credentials: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await loginUserApi(credentials);
      localStorage.setItem('refreshToken', response.refreshToken);
      setCookie('accessToken', response.accessToken);
      return response.user;
    } catch (err) {
      return rejectWithValue('Не удалось выполнить вход');
    }
  }
);

// Thunk: регистрация нового пользователя
export const userRegistration = createAsyncThunk(
  'user/register',
  async (userInfo: { name: string; email: string; password: string }) => {
    const result = await registerUserApi(userInfo);
    localStorage.setItem('refreshToken', result.refreshToken);
    setCookie('accessToken', result.accessToken);
    return result.user;
  }
);

// Thunk: получение данных текущего пользователя
export const userFetch = createAsyncThunk(
  'user/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const result = await getUserApi();
      return result.user;
    } catch {
      return rejectWithValue('Не удалось загрузить данные пользователя');
    }
  }
);

// Thunk: обновление профиля
export const userUpdate = createAsyncThunk(
  'user/update',
  async (updates: { name: string; email: string; password?: string }) => {
    const result = await updateUserApi(updates);
    return result.user;
  }
);

// Thunk: выход из системы
export const userLogout = createAsyncThunk('user/logout', async () => {
  await logoutApi();
  localStorage.removeItem('refreshToken');
  setCookie('accessToken', '', { expires: -1 });
});

const userSlice = createSlice({
  name: 'user',
  initialState: initialAuthState,
  reducers: {
    clearAuthError: (state) => {
      state.authError = null;
    }
  },
  extraReducers: (builder) => {
    // === Логин ===
    builder
      .addCase(userLogin.pending, (state) => {
        state.isLoading = true;
        state.authError = null;
      })
      .addCase(userLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(userLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.authError = (action.payload as string) || 'Ошибка авторизации';
      });

    // === Регистрация ===
    builder
      .addCase(userRegistration.pending, (state) => {
        state.isLoading = true;
        state.authError = null;
      })
      .addCase(userRegistration.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(userRegistration.rejected, (state, action) => {
        state.isLoading = false;
        state.authError = action.error.message || 'Ошибка при регистрации';
      });

    // === Загрузка пользователя ===
    builder
      .addCase(userFetch.pending, (state) => {
        state.isLoading = true;
        state.authError = null;
      })
      .addCase(userFetch.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(userFetch.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      });

    // === Обновление профиля ===
    builder
      .addCase(userUpdate.pending, (state) => {
        state.isLoading = true;
        state.authError = null;
      })
      .addCase(userUpdate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload;
      })
      .addCase(userUpdate.rejected, (state, action) => {
        state.isLoading = false;
        state.authError = action.error.message || 'Не удалось обновить профиль';
      });

    // === Логаут ===
    builder
      .addCase(userLogout.fulfilled, (state) => {
        state.currentUser = null;
        state.isAuthenticated = false;
        state.authError = null;
      })
      .addCase(userLogout.rejected, (state, action) => {
        state.authError =
          action.error.message || 'Ошибка при выходе из аккаунта';
      });
  }
});

export const { clearAuthError } = userSlice.actions;
export default userSlice.reducer;
