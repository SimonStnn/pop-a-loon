import { ClassValue } from 'clsx';
import { CircleHelp } from 'lucide-react';
import React from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/utils';

type InfoIconProps = {
  className?: ClassValue;
  /** Accessible name of the button, e.g. "About snooze". */
  label?: string;
  children?: React.ReactNode;
};

export default (props: InfoIconProps) => {
  return (
    <Popover>
      <PopoverTrigger aria-label={props.label ?? 'More information'}>
        <CircleHelp
          size={14}
          className={cn('text-muted-foreground', props.className)}
        />
      </PopoverTrigger>
      <PopoverContent>{props.children}</PopoverContent>
    </Popover>
  );
};
