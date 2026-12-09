import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';

// Ajusta el tamaño en pasos de 1 px hasta que el texto cabe en una sola línea.
const FitText = ({ text, baseSize = 13, minSize = 8, maxLines = 2, className = '', style }) => {
  const hostRef = useRef(null);
  const textRef = useRef(null);
  const canvasRef = useRef(null);
  const [fontSize, setFontSize] = useState(baseSize);

  const fit = useCallback(() => {
    const host = hostRef.current;
    const node = textRef.current;
    if (!host || !node || host.clientWidth === 0) return;

    const fits = () => {
      const computed = window.getComputedStyle(node);
      const lineHeight = parseFloat(computed.lineHeight) || size * 1.05;
      if (node.scrollHeight > lineHeight * maxLines + 3) return false;

      if (!canvasRef.current) canvasRef.current = document.createElement('canvas');
      const context = canvasRef.current.getContext('2d');
      if (!context) return true;
      context.font = `${computed.fontStyle} ${computed.fontWeight} ${computed.fontSize} ${computed.fontFamily}`;
      const widestWord = text
        .split(/\s+/)
        .reduce((widest, word) => Math.max(widest, context.measureText(word).width), 0);
      return widestWord <= host.clientWidth + 1;
    };

    let size = baseSize;
    node.style.fontSize = `${size}px`;
    while (!fits() && size > minSize) {
      size -= 1;
      node.style.fontSize = `${size}px`;
    }
    setFontSize((previous) => (previous === size ? previous : size));
  }, [baseSize, minSize, maxLines, text]);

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
        className="block w-full text-center"
        style={{ fontSize: `${fontSize}px`, textWrap: 'balance' }}
      >
        {text}
      </span>
    </span>
  );
};

export default FitText;
