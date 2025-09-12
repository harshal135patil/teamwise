import { createSlice, PayloadAction } from '@reduxjs/toolkit'

const layoutSlice = createSlice({
  name: 'layoutSlice',
  initialState: {
    isSidebarOpen: false,
    sidebarToggle: true,
    isFileModalOpen: false,
  },
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen
    },
    setSidebarToggle: (state, action: PayloadAction<boolean | undefined>) => {
      state.sidebarToggle = typeof action.payload === 'boolean' ? action.payload : !state.sidebarToggle
    },
    setFileModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isFileModalOpen = action.payload
    },
  },
})

export const { toggleSidebar, setSidebarToggle, setFileModalOpen } = layoutSlice.actions
export default layoutSlice.reducer
