import React, { useEffect, useState } from 'react';
import Main from '@/components/Main';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import log from '@/managers/log';
import storage from '@/managers/storage';
import NoParty from '@/popup/components/party/NoParty';
import PartyView from '@/popup/components/party/PartyView';
import { describePartyError } from '@/popup/party';
import remote from '@/remote';
import type { Party, User } from '@/const';

export default () => {
  const [user, setUser] = useState<User | null>(null);
  // undefined: not known yet; null: not in a party.
  const [party, setParty] = useState<Party | null | undefined>(undefined);
  const [canJoinAt, setCanJoinAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateParty = async (next: Party | null, joinAt?: string | null) => {
    setParty(next);
    if (joinAt !== undefined) setCanJoinAt(joinAt);
    await storage.local.set('party', next);
  };

  const load = async () => {
    setError(null);
    try {
      const result = await remote.getParty();
      await updateParty(result.party, result.canJoinAt ?? null);
    } catch (e) {
      log.error('Could not load the party', e);
      setError(describePartyError(e));
    }
  };

  useEffect(() => {
    (async () => {
      setUser(await storage.sync.get('user'));
      // Show the last known party while the fresh one loads.
      const cached = await storage.local.get('party');
      if (cached !== undefined) setParty(cached);
      await load();
    })();
  }, []);

  let content: React.ReactNode;
  if (error && party === undefined) {
    content = (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <p className="text-sm">{error}</p>
        <Button variant="outline" size="xs" onClick={load}>
          Try again
        </Button>
      </div>
    );
  } else if (party === undefined || !user) {
    content = (
      <div className="flex flex-col gap-3 py-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
      </div>
    );
  } else if (party === null) {
    content = (
      <NoParty
        hasUsername={!!user.username}
        canJoinAt={canJoinAt}
        onParty={(next) => updateParty(next)}
      />
    );
  } else {
    content = (
      <PartyView party={party} selfId={user.id} onParty={updateParty} />
    );
  }

  return <Main className="py-1">{content}</Main>;
};
