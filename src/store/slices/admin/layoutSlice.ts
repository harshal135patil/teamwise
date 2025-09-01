import { createSlice, PayloadAction } from '@reduxjs/toolkit'

const layoutSlice = createSlice({
  name: 'layoutSlice',
  initialState: {
    isSidebarOpen: false,
    sidebarToggle: true,
  },
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen
    },
    setSidebarToggle: (state, action: PayloadAction<boolean | undefined>) => {
      state.sidebarToggle = typeof action.payload === "boolean" ? action.payload : !state.sidebarToggle;
    },
  },
})

export const { toggleSidebar ,setSidebarToggle} = layoutSlice.actions
export default layoutSlice.reducer
