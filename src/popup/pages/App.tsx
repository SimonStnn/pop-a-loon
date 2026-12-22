import React, { useState, useEffect } from 'react';
import browser from 'webextension-polyfill';
import Main from '@/components/Main';
import { Message } from '@/const';
import storage from '@/managers/storage';

const App: React.FC = () => {
  const [balloonCount, setBalloonCount] = useState(0);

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
        <section className="flex flex-grow flex-col items-center justify-center gap-2">
          <span className="flex items-center justify-center text-4xl font-bold drop-shadow">
            {balloonCount}
          </span>
          <span className="text-base">
            {balloonCount === 1 ? 'Balloon popped' : 'Balloons popped'}
          </span>
        </section>
      </Main>
    </>
  );
};

export default App;
