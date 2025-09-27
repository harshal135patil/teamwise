import { SvgIcon } from "../../../shared/icons";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { setAdminMode } from "../../../store/slices/themeCustomizerSlice";

const DarkLight = () => {
  const dispatch = useAppDispatch()
  const darkModeHandler = (data: string) => dispatch(setAdminMode(data))
  const { adminMode } = useAppSelector((store) => store.theme)
  console.log("🚀 ~ DarkLight ~ adminMode:", adminMode)

  return (
    <li className="nav-menu-li" onClick={() => darkModeHandler(adminMode !== 'light' ? 'light' : 'dark')}>
      {adminMode === 'dark' ? (
        <SvgIcon className="common-svg-hw fill-none for-light" iconId="sun" />
      ) : (
        <SvgIcon className="common-svg-hw fill-none for-dark" iconId="moon" />
      )}
    </li>
  );
};

export default DarkLight;
