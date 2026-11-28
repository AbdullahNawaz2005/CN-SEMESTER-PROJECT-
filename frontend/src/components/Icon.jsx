
/**
 * Material icon helper. Uses Material Symbols Outlined.
 */
export default function Icon({ name, className = '', size = 18 }) {
  return (
    <span aria-hidden="true"
      className={`material-symbols-outlined ${className}`}
      style={{ fontSize: `${size}px` }}
    >
      {name}
    </span>
  );
}
