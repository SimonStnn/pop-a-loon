import { AlertCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Main from '@/components/Main';
import DeleteUser from '@/components/forms/DeleteUser';
import Developer from '@/components/forms/Developer';
import LocalSettings from '@/components/forms/LocalSettings';
import RecoveryCode from '@/components/forms/RecoveryCode';
import UpdateUser from '@/components/forms/UpdateUser';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDebugMode } from '@/popup/hooks/useDebugMode';

const tabs = ['balloons', 'account', 'advanced'] as const;

// Keep inactive tabs mounted, so switching does not discard unsaved input.
const tabContentProps = {
  forceMount: true,
  // The popup is at most 600px high, so a long tab scrolls. The horizontal
  // padding leaves room for focus rings and slider thumbs.
  className:
    '-mx-2 mt-3 max-h-[420px] min-h-[240px] space-y-4 overflow-y-auto px-2 py-1 data-[state=inactive]:hidden',
} as const;

export default () => {
  const { enabled } = useDebugMode();
  // The tab lives in the URL so messages elsewhere in the popup can link to it.
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');

  // Debug options are not meant for regular users, so the Advanced tab stays
  // hidden until the header links to it (see `useSettingsUnlock`) or debug
  // logging is on. Once shown it stays until Settings is left, so turning
  // logging off does not make it vanish mid-use.
  const showAdvanced = enabled || requestedTab === 'advanced';
  const [unlocked, setUnlocked] = useState(showAdvanced);
  useEffect(() => {
    if (showAdvanced) setUnlocked(true);
  }, [showAdvanced]);

  const tab = tabs.find((name) => name === requestedTab) ?? 'balloons';

  return (
    <Main>
      <Tabs
        value={tab}
        onValueChange={(value) =>
          setSearchParams({ tab: value }, { replace: true })
        }
      >
        <TabsList size="sm" stretch className="w-full">
          <TabsTrigger size="sm" value="balloons">
            Balloons
          </TabsTrigger>
          <TabsTrigger size="sm" value="account">
            Account
          </TabsTrigger>
          {unlocked && (
            <TabsTrigger size="sm" value="advanced">
              Advanced
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="balloons" {...tabContentProps}>
          <LocalSettings />
        </TabsContent>

        <TabsContent value="account" {...tabContentProps}>
          <UpdateUser />
          <Separator />
          <RecoveryCode />
          <Separator />
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="h-7 w-full border-destructive px-2 py-1 text-destructive hover:text-destructive"
              >
                Delete account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete account</DialogTitle>
                <DialogDescription asChild>
                  <Alert variant="destructive" className="text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle className="w-min">Danger</AlertTitle>
                    <AlertDescription>
                      This action is not reversible. Please be certain.
                    </AlertDescription>
                  </Alert>
                </DialogDescription>
              </DialogHeader>
              <DeleteUser />
            </DialogContent>
          </Dialog>
        </TabsContent>

        {unlocked && (
          <TabsContent value="advanced" {...tabContentProps}>
            <Developer />
            {enabled && (
              <Button asChild size="xs" variant="outline" className="w-full">
                <Link to="/developer">Open developer info</Link>
              </Button>
            )}
          </TabsContent>
        )}
      </Tabs>
    </Main>
  );
};
