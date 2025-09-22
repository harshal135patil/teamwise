import { memo } from 'react'
import { SvgIcon } from '../../../../../shared/icons'

const SearchBox = memo(({ value, onChange,  }: { value: string; onChange: (value: string) => void }) => (
  <div className="search-box">
    <input type="text" placeholder="Start a chat (Ctrl + G)" value={value} onChange={(e) => onChange(e.target.value)} />
    <div className="search-icon">
      <SvgIcon iconId="search-bar" />
    </div>
  </div>
))

export default SearchBox
