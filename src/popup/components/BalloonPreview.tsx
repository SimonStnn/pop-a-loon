import { ClassValue } from 'clsx';
import React, { useEffect, useRef } from 'react';
import { BalloonInstance } from '@/const';
import { cn } from '@/utils';

type BalloonPreviewProps = {
  balloon: BalloonInstance;
  className?: ClassValue;
};

function removeAnimations(element: HTMLElement, depth: number = 0) {
  element.style.setProperty('animation', 'none');
  element.style.setProperty('transition', 'none');

  if (depth === 0) {
    const styleTag = document.createElement('style');
    styleTag.setAttribute('data-remove-animations', 'true');
    styleTag.textContent = `
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
        transform: none !important;
      }
    `;
    element.appendChild(styleTag);
  }

  Array.from(element.children).forEach((child) => {
    removeAnimations(child as HTMLElement, depth + 1);
  });
}

function removeEventListeners(element: HTMLElement) {
  const clonedElement = element.cloneNode(true) as HTMLElement;
  element.replaceWith(clonedElement);

  Array.from(clonedElement.children).forEach((child) => {
    removeEventListeners(child as HTMLElement);
  });

  return clonedElement;
}

/** Render a balloon as a static preview, without animations or click handlers. */
export default ({ balloon, className }: BalloonPreviewProps) => {
  const balloonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    balloon.build();
    balloon.element.className = '';

    const cleanedElement = removeEventListeners(balloon.element);
    removeAnimations(cleanedElement);
    cleanedElement.style.width = '';
    cleanedElement.style.height = cleanedElement.style.width;
    balloonRef.current?.appendChild(cleanedElement);

    // The stylesheet import is async while build() is sync.
    const timeout = setTimeout(() => {
      const stylesheet = balloon.stylesheetElement;
      if (stylesheet) {
        cleanedElement.parentElement?.appendChild(stylesheet);
      }
    }, 250);

    // If the balloon prop ever changes without a remount, drop the old
    // element so previews don't stack, and cancel the pending stylesheet move.
    return () => {
      clearTimeout(timeout);
      cleanedElement.remove();
    };
  }, [balloon]);

  return (
    <div
      ref={balloonRef}
      className={cn('relative size-16 select-none', className)}
      onDragStart={(e) => {
        if ((e.target as HTMLElement).tagName === 'IMG') e.preventDefault();
      }}
    />
  );
};
