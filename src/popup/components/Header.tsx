import { ClassValue } from 'clsx';
import { LucideIcon } from 'lucide-react';
import { ArrowLeft, List, Settings } from 'lucide-react';
import React from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import HeaderMessage from '@/components/HeaderMessage';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { cn } from '@/utils';

type iconProps = {
  to?: string;
  icon: LucideIcon;
};

type HeaderProps = {
  title?: string;
  icons?: iconProps[];
  className?: ClassValue[];
};

const routeTitles: { [key: string]: string } = {
  '/settings': 'Settings',
  '/developer': 'Developer info',
  '/general': 'Leaderboard',
  '/recover': 'Recover account',
};

const HeaderIcon = (props: iconProps) => {
  const icon = <props.icon size={20} />;

  if (!props.to)
    return (
      <div className="flex items-center justify-center p-3 text-primary-foreground opacity-80 hover:opacity-100">
        {icon}
      </div>
    );

  return (
    <Link
      to={props.to || ''}
      className="flex items-center justify-center p-3 text-primary-foreground opacity-80 hover:opacity-100"
    >
      {icon}
    </Link>
  );
};

const ListItem = (props: { href: string; title: string; children: string }) => {
  return (
    <NavigationMenuLink
      className={cn(
        navigationMenuTriggerStyle(),
        'flex h-auto w-full flex-col items-start justify-start px-2.5 py-1.5 pb-2'
      )}
      asChild
    >
      <Link to={props.href} className="relative w-full">
        <h2 className="text-base font-semibold">{props.title}</h2>
        <p
          className="w-full truncate text-xs text-muted-foreground"
          title={props.children}
        >
          {props.children}
        </p>
      </Link>
    </NavigationMenuLink>
  );
};

export default (props: HeaderProps) => {
  const location = useLocation();

  const title = Object.keys(routeTitles).includes(location.pathname)
    ? routeTitles[location.pathname]
    : props.title || 'Pop-a-loon';

  return (
    <>
      <header className="h-11 select-none bg-primary text-primary-foreground">
        <h1 className="absolute flex h-11 w-full items-center justify-center text-xl font-bold">
          {title}
        </h1>
        <NavigationMenu className="">
          <NavigationMenuList className="h-11 w-dvw max-w-full justify-end space-x-0 px-1">
            {location.pathname !== '/' && (
              <NavigationMenuItem>
                <HeaderIcon to="/" icon={ArrowLeft} />
              </NavigationMenuItem>
            )}
            <div className="flex-grow" />
            <NavigationMenuItem>
              <NavigationMenuTrigger
                hideCheveron
                className="h-11 max-h-11 bg-transparent p-0 hover:bg-transparent focus:bg-transparent"
                onPointerMove={(e) => e.preventDefault()}
              >
                <HeaderIcon icon={List} />
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuIndicator />
                <ul className="grid w-[400px] grid-cols-2 p-2">
                  <ListItem href="/general" title="Leaderboard">
                    View the top players of all time.
                  </ListItem>
                  <ListItem href="/statistics" title="History">
                    View your pop history.
                  </ListItem>
                  <ListItem href="/discovery" title="Discovered balloons">
                    A list of your discovered balloons.
                  </ListItem>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <HeaderIcon to="/settings" icon={Settings} />
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </header>
      {location.pathname !== '/recover' && <HeaderMessage />}
    </>
  );
};
