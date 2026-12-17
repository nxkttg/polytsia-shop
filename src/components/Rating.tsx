export function Rating({ value }: { value: number }) {
  return (
    <span className="rating">
      <span aria-hidden="true">★</span> {value.toFixed(1)}
      <span className="visually-hidden"> з 5</span>
    </span>
  );
}
