import React, { useState, useEffect } from 'react';
import browser from 'webextension-polyfill';
import HomeProgress from '@/components/HomeProgress';
import Main from '@/components/Main';
import { Message } from '@/const';
import storage from '@/managers/storage';

const App: React.FC = () => {
  const [balloonCount, setBalloonCount] = useState<number | null>(null);

  useEffect(() => {
    storage.sync.get('user').then((user) => setBalloonCount(user?.count || 0));

    const onMessage = (message: Message) => {
      if (message.action === 'updateCounter') {
        setBalloonCount(message.balloonCount);
      }
    };
    browser.runtime.onMessage.addListener(onMessage);
    return () => browser.runtime.onMessage.removeListener(onMessage);
  }, []);

  return (
    <>
      <Main>
        <section className="flex flex-grow flex-col items-center justify-center py-2">
          <span className="text-5xl font-bold tabular-nums leading-none">
            {balloonCount ?? 0}
          </span>
          <span className="text-base">
            {balloonCount === 1 ? 'Balloon popped' : 'Balloons popped'}
          </span>
          {balloonCount === 0 && (
            <p className="mt-3 text-balance text-center text-sm text-muted-foreground">
              Your first balloon will float up while you browse.
            </p>
          )}
        </section>
        {/* Without pops there is no progress to show yet. */}
        {!!balloonCount && <HomeProgress />}
      </Main>
    </>
  );
};

export default App;
