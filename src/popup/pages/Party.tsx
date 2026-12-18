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
  // undefined: not loaded yet; null: not in a party.
  const [party, setParty] = useState<Party | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const storedUser = await storage.sync.get('user');
      if (!storedUser) throw new Error('No account in storage');
      setUser(storedUser);
      setParty((await remote.getParty()).party);
    } catch (e) {
      log.error('Could not load the party', e);
      setError(describePartyError(e));
    }
  };

  useEffect(() => {
    load();
  }, []);

  let content: React.ReactNode;
  if (error) {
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
    content = <NoParty hasUsername={!!user.username} onParty={setParty} />;
  } else {
    content = <PartyView party={party} selfId={user.id} onParty={setParty} />;
  }

  return <Main className="py-1">{content}</Main>;
};
