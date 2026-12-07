import { Search, X } from 'lucide-react';

export default function SearchInput({ value, onChange, disabled, searching }) {
  return (
    <div className="field field--grow">
      <label className="field__label" htmlFor="search-data">Search Data</label>
      <div className={`search-box ${disabled ? 'is-disabled' : ''}`}>
        <Search size={17} className="search-box__icon" />
        <input
          id="search-data"
          type="search"
          placeholder={disabled ? 'Select a table to search…' : 'Search client code, PAN, email, mobile or any value…'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          autoComplete="off"
        />
        {searching && <span className="spinner spinner--sm" aria-label="Searching" />}
        {value && !disabled && (
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => onChange('')} aria-label="Clear search"><X size={14} /></button>
        )}
      </div>
    </div>
  );
}
