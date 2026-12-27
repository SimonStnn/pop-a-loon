import type * as ReactModule from 'react';

type SelectModule = typeof import('@/popup/components/ui/select');

let unmount = () => {};

/** Renders a Select in a popup built for the given browser and opens it. */
async function openSelect(browserName: string) {
  jest.resetModules();
  process.env.BROWSER = browserName;

  const React: typeof ReactModule = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { act } = await import('react-dom/test-utils');
  const { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } =
    (await import('@/popup/components/ui/select')) as SelectModule;

  const onValueChange = jest.fn();
  const h = React.createElement;
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  await act(async () =>
    root.render(
      h(
        Select,
        { onValueChange },
        h(SelectTrigger, null, h(SelectValue, { placeholder: 'Pick' })),
        h(SelectContent, null, h(SelectItem, { value: 'a' }, 'Option A'))
      )
    )
  );
  unmount = () => {
    act(() => root.unmount());
    container.remove();
  };

  const press = (target: Element, key: string) =>
    act(async () => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true })
      );
    });
  const fireOnWindow = (type: string) =>
    act(async () => {
      window.dispatchEvent(new Event(type));
    });
  const option = () => document.querySelector('[role=option]');

  await press(container.querySelector('[role=combobox]')!, 'Enter');
  expect(option()).not.toBeNull();

  return { press, fireOnWindow, option, onValueChange };
}

beforeEach(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  (globalThis as any).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView = jest.fn();
});

afterEach(() => {
  unmount();
  delete process.env.BROWSER;
  delete (globalThis as any).ResizeObserver;
  delete (globalThis as any).IS_REACT_ACT_ENVIRONMENT;
});

// The popups of these browsers emit window events when their content changes.
test.each([
  ['safari', 'resize'],
  ['safari', 'blur'],
  ['firefox', 'resize'],
  ['firefox', 'blur'],
])('an open Select in %s survives a window %s', async (name, type) => {
  const { press, fireOnWindow, option, onValueChange } = await openSelect(name);

  await fireOnWindow(type);
  expect(option()).not.toBeNull();

  await press(option()!, 'Enter');
  expect(onValueChange).toHaveBeenCalledWith('a');
  expect(option()).toBeNull();
});

test.each(['resize', 'blur'])(
  'a closed Select in Safari leaves window %s events alone',
  async (type) => {
    const { press, fireOnWindow, option } = await openSelect('safari');
    await press(option()!, 'Enter');

    const listener = jest.fn();
    window.addEventListener(type, listener);
    await fireOnWindow(type);
    window.removeEventListener(type, listener);
    expect(listener).toHaveBeenCalledTimes(1);
  }
);

test.each(['resize', 'blur'])(
  'an open Select in Chrome still closes on window %s',
  async (type) => {
    const { fireOnWindow, option } = await openSelect('chrome');

    await fireOnWindow(type);
    expect(option()).toBeNull();
  }
);
