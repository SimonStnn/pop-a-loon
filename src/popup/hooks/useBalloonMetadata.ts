import { useEffect, useState } from 'react';
import { BalloonMetadata } from '@/const';
import remote from '@/remote';

let cachedMetadata: BalloonMetadata[] | null = null;

/** Fetch balloon display metadata once and share it between popup pages. */
export default function useBalloonMetadata() {
  const [metadata, setMetadata] = useState<BalloonMetadata[]>(
    cachedMetadata ?? []
  );

  useEffect(() => {
    let active = true;
    if (cachedMetadata) return;

    remote.getBalloons().then(({ balloons }) => {
      // Only cache non-empty responses: `getBalloons()` also resolves empty
      // when the backend is old or the request failed, and caching that would
      // pin the fallback to the whole popup session. Refetching on the next
      // mount costs one request and recovers from transient failures.
      if (balloons.length > 0) cachedMetadata = balloons;
      if (active) setMetadata(balloons);
    });

    return () => {
      active = false;
    };
  }, []);

  return metadata;
}
