import { createSlice } from "@reduxjs/toolkit";
import { STORAGE_KEYS } from "../../constants";
import { getStorage } from "../../utils";

const storage = getStorage();

const initialState = {
  token: storage.getItem(STORAGE_KEYS.TOKEN) || null,
  user: storage.getItem(STORAGE_KEYS.USER) || null,
  isAuthenticated: !!storage.getItem(STORAGE_KEYS.TOKEN),
};

const teamSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setTeamName: (_, action) => {
      storage.setItem(STORAGE_KEYS.TEAM_NAME, action.payload);
    },
  },
});

export const { setTeamName } = teamSlice.actions;

export default teamSlice.reducer; 