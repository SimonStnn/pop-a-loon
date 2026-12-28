import fs from 'fs';
import { createInlineSvg } from '@/utils/inline-svg';
import { globSync } from 'glob';

const source = `
  <svg width="128px" height="128px">
    <defs>
      <linearGradient id="balloonGradient" />
      <style>.cls-1 { fill: url(#balloonGradient); }</style>
    </defs>
    <path id="shape" class="cls-1" fill="url(#balloonGradient)" />
  </svg>`;

test('adds a viewBox and namespaces IDs, references, and classes', () => {
  const first = createInlineSvg(source, 'pal-default-1');
  const second = createInlineSvg(source, 'pal-gold-2');

  expect(first.getAttribute('viewBox')).toBe('0 0 128 128');
  const gradient = first.querySelector('linearGradient')!;
  const path = first.querySelector('path')!;
  expect(gradient.id).toBe('pal-default-1-balloonGradient');
  expect(path.id).toBe('pal-default-1-shape');
  expect(path.getAttribute('fill')).toBe('url(#pal-default-1-balloonGradient)');
  expect(path.getAttribute('class')).toBe('pal-default-1-cls-1');
  expect(first.querySelector('style')?.textContent).toContain(
    '.pal-default-1-cls-1 { fill: url(#pal-default-1-balloonGradient); }'
  );

  expect(second.querySelector('linearGradient')!.id).toBe(
    'pal-gold-2-balloonGradient'
  );
  expect(second.querySelector('path')!.getAttribute('fill')).toBe(
    'url(#pal-gold-2-balloonGradient)'
  );
});

test('preserves an existing viewBox', () => {
  const svg = createInlineSvg(
    '<svg viewBox="0 0 135 135"><path /></svg>',
    'pal-christmas-1'
  );
  expect(svg.getAttribute('viewBox')).toBe('0 0 135 135');
});

test.each(globSync('resources/balloons/*/*.svg'))(
  '%s has no <style> element that a strict page CSP would block',
  (file) => {
    expect(fs.readFileSync(file, 'utf8')).not.toMatch(/<style/);
  }
);
