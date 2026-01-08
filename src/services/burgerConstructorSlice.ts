import {
  createSlice,
  createAsyncThunk,
  nanoid,
  PayloadAction
} from '@reduxjs/toolkit';
import { orderBurgerApi } from '../utils/burger-api';
import { TConstructorIngredient, TOrder, TIngredient } from '@utils-types';
import { RootState } from './rootReducer';

export type TConstructorState = {
  burgerItems: {
    bun: TConstructorIngredient | null;
    ingredients: TConstructorIngredient[];
  };
  orderRequest: boolean;
  orderModalData: TOrder | null;
  error: string | null;
};

const initialState: TConstructorState = {
  burgerItems: {
    bun: null,
    ingredients: []
  },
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

export const burgerConstructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    addToConstructor: {
      reducer: (state, action: PayloadAction<TConstructorIngredient>) => {
        if (action.payload.type === 'bun') {
          state.burgerItems.bun = action.payload;
        } else {
          state.burgerItems.ingredients.push(action.payload);
        }
      },
      prepare: (ingredient: TIngredient) => ({
        payload: { ...ingredient, id: nanoid() }
      })
    },

    removeIngredient: (state, action: PayloadAction<string>) => {
      state.burgerItems.ingredients = state.burgerItems.ingredients.filter(
        (item) => item.id !== action.payload
      );
    },

    clearConstructor: (state) => {
      state.burgerItems = { bun: null, ingredients: [] };
      state.orderModalData = null;
    },

    closeOrderModal: (state) => {
      state.orderModalData = null;
    },

    setConstructorFromStorage: (
      state,
      action: PayloadAction<TConstructorState['burgerItems']>
    ) => {
      state.burgerItems = action.payload;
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
  closeOrderModal,
  setConstructorFromStorage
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
