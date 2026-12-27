import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useDebugMode } from '@/popup/hooks/useDebugMode';

export default () => {
  const { enabled, toggle } = useDebugMode();

  return (
    <div className="space-y-2">
      <Label htmlFor="setting-debug-logging" className="flex justify-between">
        <span>Debug logging</span>
        <Checkbox
          id="setting-debug-logging"
          className="size-4"
          checked={enabled}
          onCheckedChange={toggle}
        />
      </Label>
      <p className="text-sm text-muted-foreground">Enable debug logging.</p>
    </div>
  );
};
