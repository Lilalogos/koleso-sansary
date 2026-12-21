export function Seal({
  met,
  children,
}: {
  met: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className={`seal ${met ? "seal-met" : "seal-empty"}`}>
      {children}
    </span>
  );
}
