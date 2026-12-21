export default function Banners({ notices, onDismiss }) {
  return (
    <div className="banners" aria-live="polite">
      {notices.map((n) => (
        <div key={n.id} className={`banner banner-${n.type}`} role={n.type === 'error' ? 'alert' : 'status'}>
          <span>{n.message}</span>
          <button type="button" className="icon-btn" onClick={() => onDismiss(n.id)} aria-label="Dismiss message">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
