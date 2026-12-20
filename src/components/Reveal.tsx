import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { useDeviceCapability } from '../context/DeviceCapabilityContext';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'span';
  priority?: boolean;
}

/**
 * Scroll reveal, driven by anime.js.
 *
 * PERF: only `opacity` and `translateY` are animated (compositor-only), so the
 * entrance never triggers layout or paint of the animated element itself.
 * Reduced-motion users and the low-end device tier get the final state
 * immediately, with no animation object created at all.
 *
 * `priority` marks above-the-fold content: it animates on mount instead of
 * waiting for the IntersectionObserver.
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
      { threshold: 0.1, rootMargin: '0px 0px 12% 0px' }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [priority, skipMotion]);

  // Entrance: anime.js, compositor-only properties only.
  useEffect(() => {
    if (skipMotion || !isVisible) return;
    const element = ref.current;
    if (!element) return;

    const animation = animate(element, {
      opacity: [0, 1],
      translateY: [12, 0],
      duration: 380,
      // Call sites pass generous stagger delays (up to ~500ms); compress
      // them so the entrance feels immediate without losing the cascade.
      delay: Math.min(Math.round(delay * 0.3), 150),
      ease: 'outQuart',
    });

    return () => {
      animation.cancel();
    };
  }, [isVisible, skipMotion, delay]);

  const Component = as;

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
      style={isVisible ? undefined : { opacity: 0 }}
      className={`reveal ${isVisible ? '' : 'will-change-transform'} ${className}`}
    >
      {children}
    </Component>
  );
};
