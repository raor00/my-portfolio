import { useId } from "react";

interface ChoiceProps<T extends string> {
  legend: string;
  hideLegend?: boolean;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Segmented control backed by a native radio group, so arrow keys work without extra code. */
export function Choice<T extends string>({ legend, hideLegend = false, options, value, onChange }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className="choice">
      <legend className={hideLegend ? "sr-only" : "meta mb-1 font-semibold"}>{legend}</legend>
      <div className="flex flex-wrap gap-1">
        {options.map((option) => (
          <label key={option.value}>
            <input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
