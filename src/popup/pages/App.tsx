import React, { useState, useEffect } from 'react';
import browser from 'webextension-polyfill';
import Main from '@/components/Main';
import { Message } from '@/const';
import storage from '@/managers/storage';

const App: React.FC = () => {
  const [balloonCount, setBalloonCount] = useState(0);

  const fetchBalloonCount = async () => {
    const count = (await storage.sync.get('user'))?.count;
    setBalloonCount(count || 0);
  };

  useEffect(() => {
    const listener = (message: Message) => {
      if (message.action === 'updateCounter') {
        setBalloonCount(message.balloonCount);
      }
    };
    browser.runtime.onMessage.addListener(listener);
    fetchBalloonCount();

    return () => browser.runtime.onMessage.removeListener(listener);
  }, []);

  return (
    <>
      <Main>
        <section className="flex flex-grow flex-col items-center justify-center gap-2">
          <span className="flex items-center justify-center text-4xl font-bold drop-shadow">
            {balloonCount}
          </span>
          <span className="text-base">
            {balloonCount === 1 ? 'Baloon popped' : 'Balloons popped'}
          </span>
        </section>
      </Main>
    </>
  );
};

export default App;
