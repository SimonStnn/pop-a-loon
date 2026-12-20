import { Flame } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import browser from 'webextension-polyfill';
import Main from '@/components/Main';
import { Message } from '@/const';
import storage from '@/managers/storage';

const App: React.FC = () => {
  const [balloonCount, setBalloonCount] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);

  useEffect(() => {
    const fetchUser = async () => {
      const user = await storage.sync.get('user');
      setBalloonCount(user?.count || 0);
      setCurrentStreak(user?.currentStreak || 0);
      setLongestStreak(user?.longestStreak || 0);
    };

    const onMessage = (message: Message) => {
      if (message.action === 'updateCounter') {
        setBalloonCount(message.balloonCount);
        if (message.currentStreak !== undefined) {
          setCurrentStreak(message.currentStreak);
        }
        if (message.longestStreak !== undefined) {
          setLongestStreak(message.longestStreak);
        }
      }
    };

    fetchUser();
    browser.runtime.onMessage.addListener(onMessage);
    return () => browser.runtime.onMessage.removeListener(onMessage);
  }, []);

  return (
    <>
      <Main>
        <section className="flex flex-grow flex-col items-center justify-center gap-2 py-2">
          <span className="flex items-center justify-center text-4xl font-bold drop-shadow">
            {balloonCount}
          </span>
          <span className="text-base">
            {balloonCount === 1 ? 'Baloon popped' : 'Balloons popped'}
          </span>
          {currentStreak > 0 && (
            <div className="mt-1 flex flex-col items-center gap-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-800">
                <Flame
                  className="size-4 fill-orange-500/20 text-orange-600"
                  aria-hidden="true"
                />
                {currentStreak} day streak
              </span>
              <span className="text-xs text-muted-foreground">
                Best: {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
              </span>
            </div>
          )}
        </section>
      </Main>
    </>
  );
};

export default App;
