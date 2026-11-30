// Four-point star used as a soft decorative accent.
const Sparkle = ({ className = '', size = 18, delay = 0 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    aria-hidden="true"
    className={`sparkle ${className}`}
    style={{ animationDelay: `${delay}s` }}
  >
    <path fill="currentColor" d="M12 0c.6 5.4 3.6 9.6 12 12-8.4 2.4-11.4 6.6-12 12-.6-5.4-3.6-9.6-12-12C8.4 9.6 11.4 5.4 12 0Z" />
  </svg>
);

export default Sparkle;
