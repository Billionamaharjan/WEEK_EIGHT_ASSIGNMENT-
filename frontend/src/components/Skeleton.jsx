export default function Skeleton({ count = 6 }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading tasks">
      {Array.from({ length: count }, (_, i) => (
        <div className="card skeleton" key={i}>
          <div className="sk sk-title" />
          <div className="sk sk-line" />
          <div className="sk sk-line short" />
          <div className="sk sk-foot" />
        </div>
      ))}
    </div>
  );
}
