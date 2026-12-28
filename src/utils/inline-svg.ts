function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createInlineSvg(source: string, prefix: string) {
  const svg = new DOMParser().parseFromString(
    source,
    'image/svg+xml'
  ).documentElement;
  if (svg.nodeName !== 'svg') throw new Error('Invalid balloon SVG');

  if (!svg.hasAttribute('viewBox')) {
    const width = Number.parseFloat(svg.getAttribute('width') ?? '') || 128;
    const height = Number.parseFloat(svg.getAttribute('height') ?? '') || 128;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  }

  // Fill the wrapper, also in pop fragments that balloon CSS does not reach.
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('display', 'block');

  const idMap = new Map<string, string>();
  svg.querySelectorAll('[id]').forEach((element) => {
    const oldId = element.id;
    const newId = `${prefix}-${oldId}`;
    idMap.set(oldId, newId);
    element.id = newId;
  });

  const classMap = new Map<string, string>();
  svg.querySelectorAll('[class]').forEach((element) => {
    const classes = (element.getAttribute('class') ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((name) => {
        if (!classMap.has(name)) classMap.set(name, `${prefix}-${name}`);
        return classMap.get(name)!;
      });
    element.setAttribute('class', classes.join(' '));
  });

  svg.querySelectorAll('*').forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      if (attribute.name === 'id' || attribute.name === 'class') continue;
      let value = attribute.value;
      for (const [oldId, newId] of idMap) {
        value = value.replaceAll(`url(#${oldId})`, `url(#${newId})`);
        if (
          (attribute.name === 'href' || attribute.name === 'xlink:href') &&
          value === `#${oldId}`
        ) {
          value = `#${newId}`;
        }
      }
      element.setAttribute(attribute.name, value);
    }
  });

  svg.querySelectorAll('style').forEach((element) => {
    let css = element.textContent ?? '';
    for (const [oldId, newId] of idMap) {
      css = css.replaceAll(`#${oldId}`, `#${newId}`);
    }
    for (const [oldClass, newClass] of classMap) {
      css = css.replace(
        new RegExp(`\\.${escapeRegExp(oldClass)}(?![\\w-])`, 'g'),
        `.${newClass}`
      );
    }
    element.textContent = css;
  });

  return document.importNode(svg, true) as unknown as SVGSVGElement;
}
