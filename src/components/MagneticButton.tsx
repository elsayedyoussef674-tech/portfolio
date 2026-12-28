import { useRef, useState } from 'react';

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  strength?: number;
  ariaLabel?: string;
  external?: boolean;
}

export function MagneticButton({
  children,
  href,
  onClick,
  className = '',
  strength = 0.22,
  ariaLabel,
  external = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-8, Math.min(8, dx * strength)),
      y: Math.max(-6, Math.min(6, dy * strength)),
    });
  };

  const handleLeave = () => setOffset({ x: 0, y: 0 });

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition: offset.x === 0 && offset.y === 0
      ? 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)'
      : 'transform 0.12s ease-out',
  };

  if (href) {
    return (
      <div ref={ref} onMouseMove={handleMove} onMouseLeave={handleLeave} className="inline-block">
        <a
          href={href}
          aria-label={ariaLabel}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          style={style}
          className={`inline-flex items-center justify-center ${className}`}
        >
          {children}
        </a>
      </div>
    );
  }

  return (
    <div ref={ref} onMouseMove={handleMove} onMouseLeave={handleLeave} className="inline-block">
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        style={style}
        className={`inline-flex items-center justify-center cursor-pointer ${className}`}
      >
        {children}
      </button>
    </div>
  );
}
