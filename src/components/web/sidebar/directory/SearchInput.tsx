import { SvgIcon } from '../../../../shared/icons'
import { SearchInputProps } from '../../../../types/common'
import { ChangeEvent } from 'react'

const SearchInput = ({ value, onChange, placeholder, onReset }: SearchInputProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value)
  }

  const handleClear = () => {
    onChange('')
    if (onReset) {
      onReset()
    }
  }

  return (
    <div className="search-box">
      <div className="position-relative">
        <input type="text" placeholder={placeholder} value={value} onChange={handleChange} />
        <div className="search-icon">
          {value ? (
            <button type="button" onClick={handleClear} className="clear-search">
              <SvgIcon iconId="close" />
            </button>
          ) : (
            <SvgIcon iconId="search-bar" />
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchInput
