import {
  createSlice,
  createAsyncThunk,
  nanoid,
  PayloadAction
} from '@reduxjs/toolkit';
import { orderBurgerApi } from '../utils/burger-api';
import { TConstructorIngredient, TOrder, TIngredient } from '@utils-types';
import { RootState } from './rootReducer';

// Тип для состояния слайса
export type TConstructorState = {
  burgerItems: {
    bun: TConstructorIngredient | null;
    ingredients: TConstructorIngredient[];
  };
  orderRequest: boolean;
  orderModalData: TOrder | null;
  error: string | null;
};

const savedConstructor = localStorage.getItem('burgerItems');

// Начальное состояние
const initialState: TConstructorState = {
  burgerItems: savedConstructor
    ? JSON.parse(savedConstructor)
    : { bun: null, ingredients: [] },
  orderRequest: false,
  orderModalData: null,
  error: null
};

export const createOrder = createAsyncThunk<
  TOrder,
  { ingredientIds: string[] },
  { rejectValue: string }
>(
  'burgerConstructor/createOrder',
  async ({ ingredientIds }, { rejectWithValue }) => {
    try {
      const response = await orderBurgerApi(ingredientIds);
      return response.order;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Ошибка создания заказа');
    }
  }
);
// Slice конструктора
export const burgerConstructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    addToConstructor: {
      reducer: (state, { payload }: PayloadAction<TConstructorIngredient>) => {
        if (payload.type === 'bun') {
          state.burgerItems.bun = payload;
        } else {
          state.burgerItems.ingredients.push(payload);
        }
        localStorage.setItem('burgerItems', JSON.stringify(state.burgerItems));
      },
      prepare: (ingredient: TIngredient) => ({
        payload: { ...ingredient, id: nanoid() }
      })
    },
    removeIngredient: (state, action: PayloadAction<string>) => {
      state.burgerItems.ingredients = state.burgerItems.ingredients.filter(
        (item) => item.id !== action.payload
      );
      localStorage.setItem('burgerItems', JSON.stringify(state.burgerItems));
    },
    clearConstructor: (state) => {
      state.burgerItems = { bun: null, ingredients: [] };
      state.orderModalData = null;
      localStorage.removeItem('burgerItems');
    },
    closeOrderModal: (state) => {
      state.orderModalData = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.orderRequest = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orderRequest = false;
        state.orderModalData = action.payload;
        state.burgerItems = { bun: null, ingredients: [] };
        localStorage.removeItem('burgerItems');
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.orderRequest = false;
        state.error = action.payload || 'Ошибка при создании заказа';
      });
  }
});

export const {
  addToConstructor,
  removeIngredient,
  clearConstructor,
  closeOrderModal
} = burgerConstructorSlice.actions;

export const selectBurgerItems = (state: RootState) =>
  state.burgerConstructor.burgerItems;

export const selectOrderRequest = (state: RootState) =>
  state.burgerConstructor.orderRequest;

export const selectOrderModalData = (state: RootState) =>
  state.burgerConstructor.orderModalData;

export const selectConstructorError = (state: RootState) =>
  state.burgerConstructor.error;

export default burgerConstructorSlice.reducer;
