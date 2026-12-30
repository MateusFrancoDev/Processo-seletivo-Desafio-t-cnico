/** A curva que o líquido faz ao subir pela parede do vidro. Fica colada no topo da cor. */
export function Meniscus() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-full -mb-px h-5 w-full"
      fill="currentColor"
    >
      <path d="M0 0C1 6 5 9.5 14 9.5H86C95 9.5 99 6 100 0V10H0Z" />
    </svg>
  );
}
