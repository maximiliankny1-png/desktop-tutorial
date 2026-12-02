/**
 * A seven-segment readout like a chess clock's display (DSEG7 font): the unlit segments stay faintly visible
 * behind the lit ones, as on a real LCD.
 */
export function Lcd({ value, label, className = "" }: { value: string | number; label?: string; className?: string }) {
  const text = String(value);
  // every digit's full "8" in the ghost layer ("!" is DSEG's blank digit, used for padding); separators stay
  // as they are so both layers line up
  const ghost = text.replace(/[0-9!-]/g, "8");
  return (
    <span className={`lcd ${className}`}>
      <span className="lcd-digits">
        <span className="lcd-ghost" aria-hidden>
          {ghost}
        </span>
        <span className="lcd-on" aria-label={text.replace(/!/g, "")}>
          {text}
        </span>
      </span>
      {label && <span className="lcd-label">{label}</span>}
    </span>
  );
}
