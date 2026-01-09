import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getIngredientsApi } from '../utils/burger-api';
import { TIngredient } from '../utils/types';
import { RootState } from '../services/rootReducer';

export type IngredientsState = {
  ingredients: TIngredient[];
  isLoading: boolean;
  fetchError: string | null;
  selectedIngredient: TIngredient | null;
};

const initialState: IngredientsState = {
  ingredients: [],
  isLoading: false,
  fetchError: null,
  selectedIngredient: null
};

export const fetchIngredients = createAsyncThunk<
  TIngredient[],
  void,
  { rejectValue: string }
>('ingredients/fetchIngredients', async (_, { rejectWithValue }) => {
  try {
    const response = await getIngredientsApi();
    return response;
  } catch (error: any) {
    return rejectWithValue(error.message || 'Не удалось загрузить ингредиенты');
  }
});

export const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {
    clearIngredients(state) {
      state.ingredients = [];
    },
    // выбираем один ингредиент для просмотра деталей
    selectIngredientForDetails(
      state,
      action: PayloadAction<TIngredient | null>
    ) {
      state.selectedIngredient = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.isLoading = true;
        state.fetchError = null;
      })
      .addCase(
        fetchIngredients.fulfilled,
        (state, action: PayloadAction<TIngredient[]>) => {
          state.isLoading = false;
          state.ingredients = action.payload;
        }
      )
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.isLoading = false;
        state.fetchError = action.payload || 'Ошибка при загрузке ингредиентов';
      });
  }
});

export const { clearIngredients, selectIngredientForDetails } =
  ingredientsSlice.actions;
export const ingredientsReducer = ingredientsSlice.reducer;

export const selectIngredients = (state: RootState) =>
  state.ingredients.ingredients;
export const selectIngredientsItems = selectIngredients;
export const selectIngredientsLoading = (state: RootState) =>
  state.ingredients.isLoading;
export const selectIngredientDetails = (state: RootState) =>
  state.ingredients.selectedIngredient;
export const selectIngredientsError = (state: RootState) =>
  state.ingredients.fetchError;
