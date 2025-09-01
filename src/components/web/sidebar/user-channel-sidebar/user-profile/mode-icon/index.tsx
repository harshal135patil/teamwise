import ConfigDB from '../../../../../../data/theme'
import { SvgIcon } from '../../../../../../shared/icons'
import { useAppDispatch } from '../../../../../../store/hooks'
import { addSideBarBackGround } from '../../../../../../store/slices/themeCustomizerSlice'

const Mode = () => {
  const dispatch = useAppDispatch()
  const darkModeHandler = (data: string) => dispatch(addSideBarBackGround(data))

  return (
    <div onClick={() => darkModeHandler(ConfigDB.color.mixBackgroundLayout !== 'light' ? 'light' : 'dark')}>
      <div className={`mode ${ConfigDB.color.mixBackgroundLayout !== 'light' ? 'active' : ''}`}>
        <SvgIcon className="common-svg-hw for-dark" iconId="moon" />
        <SvgIcon className="common-svg-hw for-light" iconId="sun" />
      </div>
    </div>
  )
}
export default Mode
