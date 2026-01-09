import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getFeedsApi } from '../utils/burger-api';
import { TOrder, TOrdersData } from '../utils/types';
import { RootState } from './rootReducer';

export interface FeedState extends TOrdersData {
  isLoading: boolean;
  fetchError: string | null;
}

const initialState: FeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  fetchError: null
};

// Получение данных с сервера
export const fetchFeed = createAsyncThunk<
  TOrdersData,
  void,
  { rejectValue: string }
>('feed/fetchFeed', async (_, { rejectWithValue }) => {
  try {
    const response = await getFeedsApi();
    return response;
  } catch (error: any) {
    return rejectWithValue(error.message || 'Ошибка загрузки заказов');
  }
});

export const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.isLoading = true;
        state.fetchError = null;
      })
      .addCase(
        fetchFeed.fulfilled,
        (state, action: PayloadAction<TOrdersData>) => {
          state.isLoading = false;
          state.orders = action.payload.orders;
          state.total = action.payload.total;
          state.totalToday = action.payload.totalToday;
        }
      )
      .addCase(fetchFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.fetchError = action.payload || 'Ошибка получения данных';
      });
  }
});

export default feedSlice.reducer;

export const selectFeedOrders = (state: RootState) => state.feed.orders;
export const selectFeedTotalToday = (state: RootState) => state.feed.totalToday;
export const selectFeedTotal = (state: RootState) => state.feed.total;
export const selectFeedError = (state: RootState) => state.feed.fetchError;
export const selectFeedIsLoading = (state: RootState) => state.feed.isLoading;
