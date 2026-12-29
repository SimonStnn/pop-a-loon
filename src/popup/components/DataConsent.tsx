import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { privacyPolicyUrl } from '@/const';

type DataConsentProps = {
  onAgree: () => Promise<void>;
};

/** Says what is stored and asks for a clear yes, before anything is sent. */
export default ({ onAgree }: DataConsentProps) => {
  const [busy, setBusy] = useState(false);

  const agree = async () => {
    setBusy(true);
    try {
      await onAgree();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 rounded-lg border p-4 text-left text-sm">
        <h2 className="font-medium">What we keep to run the game</h2>
        <ul className="grid list-disc gap-1 pl-4 text-muted-foreground">
          <li>
            An anonymous account: a random ID, and a public username only if you
            choose one.
          </li>
          <li>
            The balloons you pop, with their type and time, for your score and
            the leaderboard. If you join a party, also that party.
          </li>
          <li>Your IP address, only briefly, to prevent abuse.</li>
        </ul>
        <p>
          We don't collect which websites you visit or what is on them, and we
          don't sell your data.{' '}
          <a
            className="underline underline-offset-2"
            href={privacyPolicyUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            Privacy policy
          </a>
        </p>
      </section>
      <Button size="lg" onClick={agree} disabled={busy}>
        Agree and play
      </Button>
    </div>
  );
};
