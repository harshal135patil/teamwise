import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Screen } from '../../types'

interface ScreenState {
  screen: Screen
}

const initialState: ScreenState = {
  screen: 'email',
}

const screenSlice = createSlice({
  name: 'screen',
  initialState,
  reducers: {
    setScreen(state, action: PayloadAction<Screen>) {
      state.screen = action.payload
    },
  },
})

export const { setScreen } = screenSlice.actions
export default screenSlice.reducer
