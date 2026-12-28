import fetchMock from 'jest-fetch-mock';
import Balloon from '@/balloon';
import { BalloonName } from '@/const';

fetchMock.enableMocks();

class SlowBalloon extends Balloon {
  public readonly name = 'slow' as BalloonName;
  public load!: () => void;
  public fail!: (error: Error) => void;

  build() {
    this.waitFor(
      new Promise<void>((resolve, reject) => {
        this.load = resolve;
        this.fail = reject;
      })
    );
  }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('Loading a balloon', () => {
  beforeEach(() => fetchMock.resetMocks());
  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('is not on the page before its assets are loaded', async () => {
    const balloon = new SlowBalloon();
    const rising = balloon.rise();
    await flush();
    expect(balloon.element.isConnected).toBe(false);

    balloon.load();
    await rising;
    expect(balloon.element.isConnected).toBe(true);
  });

  test('is not on the page before its base styles are loaded', async () => {
    let respond!: (css: string) => void;
    fetchMock.mockResponseOnce(
      () => new Promise<string>((resolve) => (respond = resolve))
    );
    const balloon = new SlowBalloon();
    const rising = balloon.rise();
    balloon.load();
    await flush();
    expect(balloon.element.isConnected).toBe(false);

    respond('.balloon { position: fixed; }');
    await rising;
    expect(document.getElementById('balloon-styles')).not.toBeNull();
    expect(balloon.element.isConnected).toBe(true);
  });

  test('is never shown when an asset fails', async () => {
    const balloon = new SlowBalloon();
    const rising = balloon.rise();
    balloon.fail(new Error('no image'));

    await expect(rising).rejects.toThrow('no image');
    expect(balloon.element.isConnected).toBe(false);
  });

  test('stays away when it is removed while loading', async () => {
    const balloon = new SlowBalloon();
    const rising = balloon.rise();
    balloon.remove();
    balloon.load();

    await rising;
    expect(balloon.element.isConnected).toBe(false);
  });
});
