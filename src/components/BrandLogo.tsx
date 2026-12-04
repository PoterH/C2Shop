/**
 * The C2Tech mark with the Christmas hat. The box keeps the plain logo's size;
 * the hat drawn on the picture reaches out past its top-left corner.
 */
export function BrandLogo({ className = 'w-9 h-9', alt = '', imgClassName = '' }: { className?: string; alt?: string; imgClassName?: string }) {
  return (
    <span className={`brand-logo relative inline-block shrink-0 ${className}`}>
      <img src="/images/logo-christmas.webp" alt={alt} width={167} height={180} decoding="async" className={`brand-logo-hat ${imgClassName}`} />
    </span>
  );
}
