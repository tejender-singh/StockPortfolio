import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface StockPrice {
  price: number;
  previousClose: number;
  currency: string;
  fetchedAt: number;
}

interface PricesState {
  prices: Record<string, StockPrice>;
}

const initialState: PricesState = {
  prices: {},
};

export const pricesSlice = createSlice({
  name: "prices",
  initialState,
  reducers: {
    setPrice: (
      state,
      action: PayloadAction<{ ticker: string; price: StockPrice }>
    ) => {
      state.prices[action.payload.ticker] = action.payload.price;
    },
    setPrices: (
      state,
      action: PayloadAction<{ prices: Record<string, StockPrice> }>
    ) => {
      state.prices = { ...state.prices, ...action.payload.prices };
    },
  },
});

export const { setPrice, setPrices } = pricesSlice.actions;
export default pricesSlice.reducer;
