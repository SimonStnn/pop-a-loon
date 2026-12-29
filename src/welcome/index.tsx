import { Loader2 } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import browser from 'webextension-polyfill';
import DataConsent from '@/components/DataConsent';
import UpdateUser from '@/components/forms/UpdateUser';
import { Button } from '@/components/ui/button';
import { giveConsent, needsConsent } from '@/consent';
import { BalloonContainerId, Message } from '@/const';
// The popup's styles, so the welcome page looks the same
import '@/popup/style.css';
import { getBrowser, sendMessage } from '@/utils';
import PinIllustration from '@/welcome/PinIllustration';
import { Step, Steps } from '@/welcome/Steps';

/**
 * - intro: what Pop-a-loon is, with the question to agree to the data use, or
 *   an "I'm ready" button for someone who already has an account
 * - offline: the player agreed, but the account could not be made yet
 * - preparing: waiting for the background to send the balloon
 * - rising: the balloon is on the page
 * - counting: the balloon was popped, waiting for the new count
 * - missed: the balloon floated away
 * - done: the first pop counted
 */
type Stage =
  | 'intro'
  | 'offline'
  | 'preparing'
  | 'rising'
  | 'counting'
  | 'missed'
  | 'done';

// After the last balloon is gone, wait this long for a pop before calling it
// missed: a popped balloon disappears before its count comes back.
const missedDelayMs = 3000;

const balloonsOnPage = () =>
  document.querySelectorAll(`#${BalloonContainerId} .balloon`).length;

/** Load the normal spawn script: it takes the token meant for this tab. */
const loadBalloon = () => {
  const script = document.createElement('script');
  script.src = browser.runtime.getURL('spawn-balloon.js');
  script.onload = () => script.remove();
  document.body.appendChild(script);
};

const closeTab = async () => {
  const tab = await browser.tabs.getCurrent();
  if (tab?.id !== undefined) await browser.tabs.remove(tab.id);
};

const firefox = getBrowser() === 'Firefox';
const pinSteps = firefox
  ? 'Click the puzzle piece in your toolbar, then the gear next to Pop-a-loon, and choose "Pin to Toolbar".'
  : 'Click the puzzle piece in your toolbar, then the pin next to Pop-a-loon.';

const Welcome = ({ askConsent }: { askConsent: boolean }) => {
  const [stage, setStage] = useState<Stage>('intro');
  const [count, setCount] = useState(0);
  const stageRef = useRef(stage);
  stageRef.current = stage;

  useEffect(() => {
    // Only a balloon that was on the page can float away.
    let seenBalloon = false;

    const onMessage = (message: Message) => {
      if (message.action === 'onboardingSpawn') {
        seenBalloon = false;
        setStage('rising');
        loadBalloon();
      } else if (message.action === 'updateCounter') {
        setCount(message.balloonCount);
        setStage('done');
      }
    };
    browser.runtime.onMessage.addListener(onMessage);

    // A click on a balloon pops it; the count follows a moment later.
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.('.balloon') && stageRef.current === 'rising') {
        setStage('counting');
      }
    };
    document.addEventListener('click', onClick, true);

    // A balloon that rises off the page removes itself.
    let missedTimer: ReturnType<typeof setTimeout> | undefined;
    const observer = new MutationObserver(() => {
      clearTimeout(missedTimer);
      if (balloonsOnPage() > 0) {
        seenBalloon = true;
        return;
      }
      if (!seenBalloon) return;
      missedTimer = setTimeout(() => {
        if (stageRef.current === 'rising') setStage('missed');
      }, missedDelayMs);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      browser.runtime.onMessage.removeListener(onMessage);
      document.removeEventListener('click', onClick, true);
      observer.disconnect();
      clearTimeout(missedTimer);
    };
  }, []);

  const ready = () => {
    setStage('preparing');
    sendMessage({ action: 'onboardingReady' });
  };

  const agree = async () => {
    if (await giveConsent()) ready();
    else setStage('offline');
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <img
        src={browser.runtime.getURL('resources/icons/icon-128.png')}
        alt=""
        className="h-16 w-16"
      />

      {stage === 'intro' && (
        <>
          <div className="grid gap-4">
            <h1 className="text-lg font-medium text-muted-foreground">
              Welcome to Pop-a-loon
            </h1>
            {/* The one thing to understand: the largest text on the page. */}
            <p className="text-balance text-3xl font-bold leading-snug">
              Every now and then, a balloon floats up while you browse.
            </p>
            <p className="text-balance text-lg text-muted-foreground">
              Spot one? Click it to pop it.
            </p>
          </div>
          {askConsent ? (
            <>
              <DataConsent onAgree={agree} />
              <div className="grid justify-items-center gap-1">
                <Button variant="link" size="xs" onClick={closeTab}>
                  Not now
                </Button>
                <p className="text-xs text-muted-foreground">
                  No balloons and no account until you agree. You can do that
                  later from the Pop-a-loon icon.
                </p>
              </div>
            </>
          ) : (
            <>
              <Button size="lg" onClick={ready}>
                I'm ready
              </Button>
              <Button variant="link" size="xs" onClick={closeTab}>
                Skip, I'll find them while browsing
              </Button>
            </>
          )}
        </>
      )}

      {stage === 'offline' && (
        <>
          <div className="grid gap-2">
            <h1 className="text-2xl font-bold">We can't reach the server</h1>
            <p className="text-muted-foreground">
              Pop-a-loon keeps trying. Your first balloon will float up while
              you browse.
            </p>
          </div>
          <Button size="lg" onClick={closeTab}>
            Start browsing
          </Button>
        </>
      )}

      {stage === 'preparing' && (
        <p className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Your first balloon is on its way…
        </p>
      )}

      {stage === 'rising' && (
        <h1 className="text-2xl font-bold">Here it comes. Pop it!</h1>
      )}

      {stage === 'counting' && (
        <p className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Counting your pop…
        </p>
      )}

      {stage === 'missed' && (
        <>
          <div className="grid gap-2">
            <h1 className="text-2xl font-bold">It got away!</h1>
            <p className="text-muted-foreground">
              Balloons don't wait. Click one before it leaves the page.
            </p>
          </div>
          <Button size="lg" onClick={ready}>
            Try again
          </Button>
        </>
      )}

      {stage === 'done' && (
        <>
          <div className="grid gap-2">
            <p className="text-6xl font-bold text-primary duration-500 animate-in fade-in zoom-in-50">
              {count}
            </p>
            <h1 className="text-2xl font-bold">Your first pop!</h1>
            <p className="text-muted-foreground">
              The rest will find you while you browse.
            </p>
          </div>

          <Steps>
            <Step number={1} title="Keep your score in sight">
              <p className="text-sm text-muted-foreground">{pinSteps}</p>
              <PinIllustration firefox={firefox} />
            </Step>
            <Step number={2} title="Join the leaderboard">
              <p className="text-sm text-muted-foreground">
                Optional: pick a name to show up on the leaderboard.
              </p>
              <UpdateUser />
            </Step>
            <Step number={3} title="Pop together" last>
              <p className="text-sm text-muted-foreground">
                Start a party with friends from the Party tab in the Pop-a-loon
                popup.
              </p>
            </Step>
          </Steps>

          <Button size="lg" onClick={closeTab}>
            Start browsing
          </Button>
        </>
      )}
    </main>
  );
};

needsConsent().then((askConsent) =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <Welcome askConsent={askConsent} />
  )
);
