"use client";

import { useId, useState } from "react";

interface AutocompleteInputProps {
  id: string;
  name: string;
  label: string;
  value: string;
  placeholder: string;
  suggestions: string[];
  required?: boolean;
  error?: string;
  onChange: (nextValue: string) => void;
}

export function AutocompleteInput({
  id,
  name,
  label,
  value,
  placeholder,
  suggestions,
  required = false,
  error,
  onChange,
}: AutocompleteInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();

  const normalized = value.trim().toLowerCase();
  const filtered = suggestions
    .filter((item) => !normalized || item.toLowerCase().includes(normalized))
    .slice(0, 8);

  const showDropdown = isOpen && filtered.length > 0;

  function handleSelect(choice: string) {
    onChange(choice);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? filtered.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#1C1C21]">
        {label}
        {required && <span className="ml-1" style={{ color: "var(--brand-primary, #050505)" }}>*</span>}
      </label>
      <input
        id={id}
        name={name}
        type="text"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={Boolean(error)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          setIsOpen(false);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setActiveIndex(-1);
        }}
        className={`min-h-[46px] w-full rounded-xl border bg-[#F4F4F5] px-3.5 py-3 text-sm text-[#0B0B0D] placeholder:text-zinc-400 focus:bg-white focus:outline-none ${
          error ? "border-red-500 focus:border-red-600" : "border-[#D9E2E8] focus:border-[#2F3437]"
        }`}
      />

      {showDropdown && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1.5 max-h-52 w-full overflow-y-auto rounded-xl border border-[#E4E4E7] bg-white py-1 text-sm text-[#0B0B0D] shadow-lg"
        >
          {filtered.map((item, idx) => (
            <li
              key={item}
              role="option"
              aria-selected={idx === activeIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(item);
              }}
              className={`cursor-pointer px-3.5 py-2.5 ${
                idx === activeIndex ? "bg-[#F2F2F2] font-semibold" : "hover:bg-[#F2F2F2]"
              }`}
            >
              {item}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-1.5 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
