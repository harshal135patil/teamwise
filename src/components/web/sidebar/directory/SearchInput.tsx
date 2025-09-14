import { SvgIcon } from '../../../../shared/icons'
import { SearchInputProps } from '../../../../types/common'
import { ChangeEvent } from 'react'

const SearchInput = ({ value, onChange, placeholder, onReset }: SearchInputProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value)
    if (onReset) {
      onReset()
    }
  }

  return (
    <div className="search-box">
      <input type="text" placeholder={placeholder} value={value} onChange={handleChange} />
      <div className="search-icon">
        <SvgIcon iconId="search-bar" />
      </div>
    </div>
  )
}

export default SearchInput
