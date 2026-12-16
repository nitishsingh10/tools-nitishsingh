import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

/**
 * React Bits: Squares interactive HTML5 canvas background
 */
export function Squares({
  direction = 'diagonal',
  speed = 0.35,
  borderColor = 'rgba(45, 51, 64, 0.55)',
  squareSize = 44,
  hoverFillColor = 'rgba(59, 130, 246, 0.16)',
  className = '',
}) {
  const canvasRef = useRef(null);
  const gridOffset = useRef({ x: 0, y: 0 });
  const hoveredSquare = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    const drawGrid = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const startX = Math.floor(gridOffset.current.x / squareSize) * squareSize;
      const startY = Math.floor(gridOffset.current.y / squareSize) * squareSize;

      ctx.lineWidth = 0.8;

      for (let x = startX; x < width + squareSize; x += squareSize) {
        for (let y = startY; y < height + squareSize; y += squareSize) {
          const squareX = x - (gridOffset.current.x % squareSize);
          const squareY = y - (gridOffset.current.y % squareSize);

          if (
            hoveredSquare.current &&
            Math.floor((x - startX) / squareSize) === hoveredSquare.current.x &&
            Math.floor((y - startY) / squareSize) === hoveredSquare.current.y
          ) {
            ctx.fillStyle = hoverFillColor;
            ctx.fillRect(squareX, squareY, squareSize, squareSize);
          }

          ctx.strokeStyle = borderColor;
          ctx.strokeRect(squareX, squareY, squareSize, squareSize);
        }
      }

      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        0,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.75
      );
      vignette.addColorStop(0, 'rgba(19, 22, 28, 0.08)');
      vignette.addColorStop(0.65, 'rgba(19, 22, 28, 0.65)');
      vignette.addColorStop(1, '#13161c');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    };

    const updateAnimation = () => {
      if (!prefersReduced) {
        const move = Math.max(speed, 0.1);
        if (direction === 'diagonal') {
          gridOffset.current.x = (gridOffset.current.x - move + squareSize) % squareSize;
          gridOffset.current.y = (gridOffset.current.y - move + squareSize) % squareSize;
        } else if (direction === 'right') {
          gridOffset.current.x = (gridOffset.current.x - move + squareSize) % squareSize;
        }
      }
      drawGrid();
      if (!prefersReduced) {
        rafId = requestAnimationFrame(updateAnimation);
      }
    };

    const handleMouseMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      if (mouseX < 0 || mouseY < 0 || mouseX > rect.width || mouseY > rect.height) {
        hoveredSquare.current = null;
        return;
      }
      const startX = Math.floor(gridOffset.current.x / squareSize) * squareSize;
      const startY = Math.floor(gridOffset.current.y / squareSize) * squareSize;
      hoveredSquare.current = {
        x: Math.floor((mouseX + gridOffset.current.x - startX) / squareSize),
        y: Math.floor((mouseY + gridOffset.current.y - startY) / squareSize),
      };
    };

    const handleMouseLeave = () => {
      hoveredSquare.current = null;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    drawGrid();
    if (!prefersReduced) {
      rafId = requestAnimationFrame(updateAnimation);
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, [direction, speed, borderColor, squareSize, hoverFillColor]);

  return <canvas ref={canvasRef} className={`rb-squares-canvas ${className}`} aria-hidden="true" />;
}

/**
 * React Bits: BlurText reveal animation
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
 * React Bits: RotatingText smoothly flips through phrases
 */
export function RotatingText({
  texts = [],
  rotationInterval = 2400,
  className = '',
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (texts.length <= 1) return undefined;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length);
    }, rotationInterval);
    return () => clearInterval(id);
  }, [texts.length, rotationInterval]);

  return (
    <span className={`rb-rotating-wrap ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={texts[index]}
          className="rb-rotating-item"
          initial={{ y: '75%', opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-75%', opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          {texts[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * React Bits: GradientText flowing color animation
 */
export function GradientText({ children, className = '' }) {
  return <span className={`rb-gradient-text ${className}`}>{children}</span>;
}

/**
 * React Bits: Magnet subtle spring pull on cursor hover
 */
export function Magnet({ children, padding = 45, magnetStrength = 5, className = '' }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  useEffect(() => {
    const onMove = (e) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = Math.abs(centerX - e.clientX);
      const distY = Math.abs(centerY - e.clientY);

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        x.set((e.clientX - centerX) / magnetStrength);
        y.set((e.clientY - centerY) / magnetStrength);
      } else {
        x.set(0);
        y.set(0);
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [padding, magnetStrength, x, y]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ display: 'inline-block', x: springX, y: springY }}
    >
      {children}
    </motion.div>
  );
}

/**
 * React Bits: TiltedCard 3D pointer tilt wrapper with dynamic sheen
 */
export function TiltedCard({ children, className = '', rotateAmplitude = 5.5, scaleOnHover = 1.015 }) {
  const ref = useRef(null);
  const rotateX = useSpring(0, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 220, damping: 24 });
  const scale = useSpring(1, { stiffness: 240, damping: 24 });

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;
    rotateX.set((-offsetY / (rect.height / 2)) * rotateAmplitude);
    rotateY.set((offsetX / (rect.width / 2)) * rotateAmplitude);
    el.style.setProperty('--glare-x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty('--glare-y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  const handleMouseEnter = () => scale.set(scaleOnHover);
  const handleMouseLeave = () => {
    scale.set(1);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div
        ref={ref}
        className={`rb-tilted-card ${className}`}
        style={{ rotateX, rotateY, scale, transformStyle: 'preserve-3d' }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children}
        <div className="rb-tilted-glare" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

/**
 * React Bits: StarBorder animated trace border container
 */
export function StarBorder({ children, className = '', ...rest }) {
  return (
    <div className={`rb-star-border ${className}`} {...rest}>
      <div className="rb-star-glow-top" aria-hidden="true" />
      <div className="rb-star-glow-bottom" aria-hidden="true" />
      <div className="rb-star-inner">{children}</div>
    </div>
  );
}

/**
 * React Bits: Dock magnification bottom bar
 */
function DockItem({ item, mouseX }) {
  const ref = useRef(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthTransform = useTransform(distance, [-130, 0, 130], [38, 54, 38]);
  const width = useSpring(widthTransform, { mass: 0.12, stiffness: 210, damping: 16 });
  const Icon = item.icon;

  const content = (
    <motion.div ref={ref} style={{ width, height: width }} className="rb-dock-item">
      <Icon size={17} />
      <span className="rb-dock-tooltip">{item.label}</span>
    </motion.div>
  );

  if (item.onClick) {
    return (
      <button type="button" onClick={item.onClick} className="rb-dock-btn" aria-label={item.label}>
        {content}
      </button>
    );
  }

  return (
    <a
      href={item.href}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener noreferrer' : undefined}
      className="rb-dock-btn"
      aria-label={item.label}
    >
      {content}
    </a>
  );
}

export function Dock({ items = [], className = '' }) {
  const mouseX = useMotionValue(Infinity);

  return (
    <nav
      aria-label="Quick navigation dock"
      className={`rb-dock ${className}`}
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
    >
      {items.map((item) => (
        <DockItem key={item.id} item={item} mouseX={mouseX} />
      ))}
    </nav>
  );
}

/**
 * React Bits: AnimatedContent scroll-in wrapper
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
 * React Bits: SpotlightCard cursor-tracking radial glow card
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(59, 130, 246, 0.18)',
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
 * React Bits: ShinyText light sweep
 */
export function ShinyText({ text, className = '' }) {
  return <span className={`rb-shiny-text ${className}`}>{text}</span>;
}

/**
 * React Bits: CountUp metric counter
 */
export function CountUp({ to, suffix = '', prefix = '', duration = 1.1 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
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
 * React Bits: DecryptedText scramble reveal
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
