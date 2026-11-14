'use client';

import { cn } from '@/lib/utils';

import { Toolbar } from './toolbar';

export function FixedToolbar(props: React.ComponentProps<typeof Toolbar>) {
  return (
    <Toolbar
      {...props}
      className={cn(
        'scrollbar-hide sticky top-0 left-0 z-20 w-full justify-between overflow-x-auto rounded-t-sm border-b border-polar-ink/25 bg-polar-sunken p-2 text-polar-ink backdrop-blur-sm',
        props.className
      )}
    />
  );
}
