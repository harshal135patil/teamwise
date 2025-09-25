import { createSlice } from '@reduxjs/toolkit'
import { ShortCutKeyState } from '../../types'

const initialState: ShortCutKeyState = {
  searchModal: false,
  searchInput: false,
}

const shortCutKeySlice = createSlice({
  name: 'shortCutKey',
  initialState,
  reducers: {
    setSearchModal(state) {
      state.searchModal = !state.searchModal
    },
    setSearchInput(state) {
      state.searchInput = !state.searchInput
    },
  },
})

export const { setSearchModal, setSearchInput } = shortCutKeySlice.actions
export default shortCutKeySlice.reducer
