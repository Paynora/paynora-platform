export default function Logo({ className = 'h-8' }: { className?: string }) {
  return (
    <img
      src="/assets/logo.png"
      alt="Paynora"
      className={className}
      onError={(e) => {
        // Fallback if user has not uploaded logo.png yet
        const el = e.currentTarget;
        el.style.display = 'none';
        const parent = el.parentElement;
        if (parent && !parent.querySelector('.logo-fallback')) {
          const span = document.createElement('span');
          span.className = 'logo-fallback text-xl font-bold gradient-text';
          span.textContent = 'Paynora';
          parent.appendChild(span);
        }
      }}
    />
  );
}
