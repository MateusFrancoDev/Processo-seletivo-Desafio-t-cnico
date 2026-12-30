export function IncompatibleWarning() {
  return (
    <p role="note" className="rounded-md border-2 border-danger p-4">
      <strong className="text-danger">Atenção: há ácido e alcalino neste pedido.</strong> Guarde
      separados e nunca misture os dois. A reação esquenta e pode espirrar.
    </p>
  );
}
