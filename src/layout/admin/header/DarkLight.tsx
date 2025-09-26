import { SvgIcon } from "../../../shared/icons";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { setAdminMode } from "../../../store/slices/themeCustomizerSlice";

const DarkLight = () => {
  const dispatch = useAppDispatch()
  const darkModeHandler = (data: string) => dispatch(setAdminMode(data))
  const { adminMode } = useAppSelector((store) => store.theme)

  return (
    <li className="nav-menu-li" onClick={() => darkModeHandler(adminMode !== 'light' ? 'light' : 'dark')}>
      {adminMode === 'dark' ? (
        <SvgIcon className="common-svg-hw fill-none for-dark" iconId="moon" />
      ) : (
        <SvgIcon className="common-svg-hw fill-none for-light" iconId="sun" />
      )}
    </li>
  );
};

export default DarkLight;
