import React from 'react';

/** Numbered steps, each in a dot, connected by a line. */
export const Steps = ({ children }: { children: React.ReactNode }) => (
  <ol className="grid w-full text-left">{children}</ol>
);

export const Step = ({
  number,
  title,
  last = false,
  children,
}: {
  number: number;
  title: string;
  last?: boolean;
  children: React.ReactNode;
}) => (
  <li className={`relative flex gap-4 ${last ? '' : 'pb-8'}`}>
    {!last && (
      <span
        aria-hidden
        className="absolute bottom-0 left-4 top-8 w-px -translate-x-1/2 bg-border"
      />
    )}
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
      {number}
    </span>
    <div className="grid min-w-0 flex-1 gap-2 pt-1">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </div>
  </li>
);
