import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { MemoryRouter as Router, Routes, Route } from 'react-router-dom';
// Import stylesheet
import './style.css';
import DataConsent from '@/components/DataConsent';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { giveConsent, needsConsent } from '@/consent';
import log from '@/managers/log';
import storage from '@/managers/storage';
import App from '@/popup/pages/App';
import DeveloperInfo from '@/popup/pages/DeveloperInfo';
import Discovery from '@/popup/pages/Discovery';
import General from '@/popup/pages/General';
import Party from '@/popup/pages/Party';
import RecoverAccount from '@/popup/pages/RecoverAccount';
import Settings from '@/popup/pages/Settings';

// The chart and date picker on the History page are large, so load that page
// only when it is opened.
const Statistics = React.lazy(
  () => import(/* webpackChunkName: "statistics" */ '@/popup/pages/Statistics')
);

/** Asked before anything else: the rest of the popup contacts the server. */
const ConsentGate = ({
  ask,
  children,
}: {
  ask: boolean;
  children: React.ReactNode;
}) => {
  const [asking, setAsking] = useState(ask);
  if (!asking) return <>{children}</>;

  return (
    <>
      <header className="flex h-11 select-none items-center justify-center bg-primary text-xl font-bold text-primary-foreground">
        <h1>Pop-a-loon</h1>
      </header>
      <main className="grid gap-4 p-4">
        <p className="text-balance text-center text-lg font-medium">
          Balloons float up while you browse. Click one to pop it.
        </p>
        <DataConsent
          onAgree={async () => {
            await giveConsent();
            setAsking(false);
          }}
        />
      </main>
    </>
  );
};

(async () => {
  log.setLevel((await storage.local.get('loglevel')) ?? log.getLevel());
  const needsRecovery = await storage.sync.get('needsRecovery');

  const askConsent = await needsConsent();

  const root = ReactDOM.createRoot(document.getElementById('root')!);
  root.render(
    <div className="max-h-[600px] w-[398px] overflow-hidden">
      <ConsentGate ask={askConsent}>
        <Router initialEntries={[needsRecovery ? '/recover' : '/']}>
          <Header />
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/general" element={<General />} />
            <Route path="/party" element={<Party />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/developer" element={<DeveloperInfo />} />
            <Route
              path="/statistics"
              element={
                <React.Suspense fallback={null}>
                  <Statistics />
                </React.Suspense>
              }
            />
            <Route path="/discovery" element={<Discovery />} />
            <Route path="/recover" element={<RecoverAccount />} />
          </Routes>
        </Router>
        <Footer />
      </ConsentGate>
    </div>
  );
})();
