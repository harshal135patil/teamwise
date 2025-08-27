import { TextInput } from '../../../../shared/form-fields'
import { SearchInputProps } from '../../../../types/common'

const SearchInput = ({ value, onChange, placeholder, onReset }: SearchInputProps) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.value)
        if (onReset) {
            onReset()
        }
    }

    return (
        <div className="search-bar">
            <TextInput
                name="search"
                id="search"
                placeholder={placeholder}
                value={value}
                onChange={handleChange}
                containerClass="search-input-container"
            />
        </div>
    )
}

export default SearchInput
