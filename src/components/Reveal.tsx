import React, { useEffect, useRef, useState } from 'react';
import { useDeviceCapability } from '../context/DeviceCapabilityContext';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'span';
  priority?: boolean;
}

/**
 * Scroll reveal.
 *
 * PERF: only `opacity` and `transform` are animated (compositor-only). The old
 * entrance also transitioned `filter: blur()`, which repaints the element every
 * frame and is the first thing to stutter on a low-end machine. Reduced-motion
 * users and the low-end device tier get the final state immediately.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  className = '',
  as = 'div',
  priority = false,
}) => {
  const { tier, isReducedMotion } = useDeviceCapability();
  const skipMotion = isReducedMotion || tier === 'low-end';
  const [isVisible, setIsVisible] = useState(priority || skipMotion);
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (priority || skipMotion) {
      setIsVisible(true);
      return;
    }

    const element = ref.current;
    if (!element) return;

    // Reveal once and disconnect: no re-hide/re-animate churn while scrolling.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [priority, skipMotion]);

  const Component = as;

  if (priority) {
    return (
      <Component
        style={{ animationDelay: `${delay}ms`, opacity: 0 }}
        className={`reveal animate-blur-out-up ${className}`}
      >
        {children}
      </Component>
    );
  }

  if (skipMotion) {
    return (
      <Component ref={ref as any} className={`reveal ${className}`}>
        {children}
      </Component>
    );
  }

  return (
    <Component
      ref={ref as any}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 will-change-transform'
      } ${className}`}
    >
      {children}
    </Component>
  );
};
