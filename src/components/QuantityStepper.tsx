interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}

export function QuantityStepper({ value, max, onChange, label }: QuantityStepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="stepper__button"
        onClick={() => {
          onChange(value - 1);
        }}
        disabled={value <= 1}
        aria-label="Зменшити кількість"
      >
        −
      </button>
      <output className="stepper__value" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="stepper__button"
        onClick={() => {
          onChange(value + 1);
        }}
        disabled={value >= max}
        aria-label="Збільшити кількість"
      >
        +
      </button>
    </div>
  );
}
