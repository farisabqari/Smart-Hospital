import { useState } from 'react';

export default function SafeImage({ src, alt, className = '', fallback, ...props }) {
  const [error, setError] = useState(false);

  if (!src || error) {
    if (fallback) return fallback;
    return (
      <div className={`bg-[#f2f2f2] flex items-center justify-center ${className}`}>
        <div className="text-center p-4">
          <div className="w-10 h-10 rounded-full bg-[#e60000]/10 flex items-center justify-center mx-auto mb-2">
            <svg className="w-5 h-5 text-[#e60000]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-[10px] text-[#bebebe]">Image unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
      loading="lazy"
      {...props}
    />
  );
}
