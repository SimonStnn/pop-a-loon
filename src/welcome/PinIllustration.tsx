import { EllipsisVertical, Pin, Puzzle, Settings } from 'lucide-react';
import React from 'react';
import browser from 'webextension-polyfill';

const highlight = 'rounded-md ring-2 ring-primary ring-offset-1';

/**
 * A drawn browser toolbar with the extensions menu open, showing what to click
 * to pin Pop-a-loon. Drawn instead of a screenshot, so it needs no network,
 * follows the theme and is small.
 */
export default ({ firefox }: { firefox: boolean }) => (
  <div
    aria-hidden
    className="bg-muted/50 w-full select-none overflow-hidden rounded-lg border text-foreground"
  >
    {/* Toolbar */}
    <div className="flex items-center gap-2 border-b bg-background px-3 py-2">
      <div className="h-6 flex-1 rounded-full bg-muted" />
      <span className={`p-1 ${highlight}`}>
        <Puzzle className="h-4 w-4" />
      </span>
      <EllipsisVertical className="h-4 w-4 text-muted-foreground" />
    </div>

    {/* Extensions menu */}
    <div className="flex justify-end p-3">
      <div className="w-56 rounded-md border bg-background p-2 shadow-md">
        <p className="px-1 pb-2 text-xs text-muted-foreground">Extensions</p>
        <div className="flex items-center gap-2 rounded bg-muted px-2 py-1.5 text-sm">
          <img
            src={browser.runtime.getURL('resources/icons/icon-16.png')}
            alt=""
            className="h-4 w-4"
          />
          <span className="flex-1">Pop-a-loon</span>
          <span className={`p-0.5 ${highlight}`}>
            {firefox ? (
              <Settings className="h-3.5 w-3.5" />
            ) : (
              <Pin className="h-3.5 w-3.5" />
            )}
          </span>
        </div>
        {firefox && (
          <div className="mt-1 flex justify-end">
            <span className={`bg-muted px-2 py-1 text-xs ${highlight}`}>
              Pin to Toolbar
            </span>
          </div>
        )}
      </div>
    </div>
  </div>
);
