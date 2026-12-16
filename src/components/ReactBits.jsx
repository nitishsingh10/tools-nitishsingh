import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

/**
 * React Bits-style BlurText reveal animation
 */
export function BlurText({ text, className = '', delay = 0, as = 'span' }) {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={`rb-blur-text ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          style={{ display: 'inline-block', willChange: 'transform, filter, opacity' }}
          initial={{ filter: 'blur(10px)', opacity: 0, y: 12 }}
          animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
          transition={{
            duration: 0.48,
            delay: delay + idx * 0.06,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </Tag>
  );
}

/**
 * React Bits-style AnimatedContent scroll-in wrapper
 */
export function AnimatedContent({
  children,
  className = '',
  delay = 0,
  distance = 22,
  duration = 0.5,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.12 });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: distance }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: distance }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * React Bits-style SpotlightCard (tracks cursor for crisp blue radial spotlight)
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(59, 130, 246, 0.16)',
  as = 'div',
  onClick,
  ...rest
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    el.style.setProperty('--spotlight-color', spotlightColor);
  };

  const Tag = as;

  return (
    <Tag
      ref={cardRef}
      className={`rb-spotlight-card ${className}`}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      {...rest}
    >
      <div className="rb-spotlight-glow" aria-hidden="true" />
      <div className="rb-spotlight-content">{children}</div>
    </Tag>
  );
}

/**
 * React Bits-style ShinyText sweeping highlight
 */
export function ShinyText({ text, className = '' }) {
  return <span className={`rb-shiny-text ${className}`}>{text}</span>;
}

/**
 * React Bits-style CountUp metric counter triggered on scroll into view
 */
export function CountUp({ to, suffix = '', prefix = '', duration = 1.1 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frameId;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setVal(Math.round(eased * to));
      if (elapsed < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {val}
      {suffix}
    </span>
  );
}

/**
 * React Bits-style DecryptedText hover/mount glyph scramble
 */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.:/';

export function DecryptedText({ text, className = '' }) {
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef(null);

  const runScramble = () => {
    clearInterval(intervalRef.current);
    let step = 0;
    intervalRef.current = setInterval(() => {
      step += 1;
      setDisplay(
        text
          .split('')
          .map((char, idx) => {
            if (char === ' ') return ' ';
            if (idx < step) return text[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );
      if (step >= text.length) {
        clearInterval(intervalRef.current);
        setDisplay(text);
      }
    }, 24);
  };

  useEffect(() => {
    runScramble();
    return () => clearInterval(intervalRef.current);
  }, [text]);

  return (
    <span className={className} onMouseEnter={runScramble}>
      {display}
    </span>
  );
}
