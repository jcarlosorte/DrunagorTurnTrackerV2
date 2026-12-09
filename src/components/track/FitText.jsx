import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';

// Ajusta el tamaño en pasos de 1 px hasta que el texto cabe en una sola línea.
const FitText = ({ text, baseSize = 13, minSize = 8, className = '', style }) => {
  const hostRef = useRef(null);
  const textRef = useRef(null);
  const [fontSize, setFontSize] = useState(baseSize);

  const fit = useCallback(() => {
    const host = hostRef.current;
    const node = textRef.current;
    if (!host || !node || host.clientWidth === 0) return;

    let size = baseSize;
    node.style.fontSize = `${size}px`;
    while (node.scrollWidth > host.clientWidth && size > minSize) {
      size -= 1;
      node.style.fontSize = `${size}px`;
    }
    setFontSize((previous) => (previous === size ? previous : size));
  }, [baseSize, minSize, text]);

  useLayoutEffect(() => {
    fit();
    const host = hostRef.current;
    if (!host || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(fit);
    observer.observe(host);
    return () => observer.disconnect();
  }, [fit]);

  return (
    <span ref={hostRef} className={`block w-full ${className}`} style={style}>
      <span
        ref={textRef}
        className="inline-block whitespace-nowrap"
        style={{ fontSize: `${fontSize}px` }}
      >
        {text}
      </span>
    </span>
  );
};

export default FitText;
