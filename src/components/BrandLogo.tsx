/**
 * The C2Tech mark with the Christmas hat, drawn inside the square of the logo.
 */
export function BrandLogo({ className = 'w-9 h-9', alt = '', imgClassName = '' }: { className?: string; alt?: string; imgClassName?: string }) {
  return (
    <span className={`brand-logo relative inline-block shrink-0 ${className}`}>
      <img src="/images/logo-christmas-2026.png" alt={alt} width={160} height={160} decoding="async" className={`block w-full h-full object-contain ${imgClassName}`} />
    </span>
  );
}
