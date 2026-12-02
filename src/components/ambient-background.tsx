
export default function AmbientBackground() {
  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="ambient-light ambient-light-green" />
      <div className="ambient-light ambient-light-blue" />
      <div className="ambient-grid" />

      {Array.from({ length: 28 }).map((_, index) => (
        <span
          key={index}
          className="light-particle"
          style={{
            left: `${(index * 37) % 100}%`,
            animationDelay: `${(index % 9) * 1.2}s`,
            animationDuration: `${14 + (index % 7) * 2}s`,
            width: `${2 + (index % 3)}px`,
            height: `${2 + (index % 3)}px`,
          }}
        />
      ))}
    </div>
  );
}
