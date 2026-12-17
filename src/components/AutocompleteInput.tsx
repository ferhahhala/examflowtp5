import { useId } from "react";

interface AutocompleteProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  required?: boolean;
}

export function AutocompleteInput({
  label,
  value,
  options,
  onChange,
  required = true,
}: AutocompleteProps) {
  const id = useId();

  return (
    <label>
      {label}

      <input
        type="text"
        list={id}
        value={value}
        required={required}
        placeholder={`Saisir ${label.toLowerCase()}...`}
        onChange={(e) => onChange(e.target.value)}
      />

      <datalist id={id}>
        {[...new Set(options)].map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </label>
  );
}