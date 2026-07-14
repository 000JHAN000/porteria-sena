import { Search } from 'lucide-react'

export const SearchBar = ({ value, onChange, placeholder = 'Buscar...' }) => {
  return (
    <div className="relative group">
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <Search className="text-gray-300 group-focus-within:text-sena-green transition-colors" size={18} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="form-input pl-11"
      />
    </div>
  )
}
