import React, { useEffect, useState } from 'react';
import browser from 'webextension-polyfill';
import { Default as DefaultBalloon } from '@/balloons';
import {
  browserCompatibility,
  type WebsiteAccess,
} from '@/browser/browser-compatibility';
import InfoIcon from '@/components/InfoIcon';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { initalConfig, type SyncStorageStructure } from '@/const';
import log from '@/managers/log';
import storage from '@/managers/storage';
import {
  askOriginPermissions,
  cn,
  safariAccessHelp,
  sendMessage,
} from '@/utils';

type Config = SyncStorageStructure['config'];

const MIN_POP_VOLUME = 0;
const VOLUME_STEP = 20;
const MAX_POP_VOLUME = 100;
const MIN_SPAWN_RATE = 0.1;
const MAX_SPAWN_RATE = 1;
const SPAWN_RATE_STEP = 0.1;
const SNOOZE_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Off', value: null },
  { label: '15 minutes', value: 15 * 60 * 1000 },
  { label: '1 hour', value: 1 * 60 * 60 * 1000 },
  { label: '3 hours', value: 3 * 60 * 60 * 1000 },
  { label: '8 hours', value: 8 * 60 * 60 * 1000 },
  { label: '24 hours', value: 24 * 60 * 60 * 1000 },
  { label: 'Until I turn it back on', value: -1 },
];

/** A time, with the day when it is not today (a 24-hour snooze). */
const formatTime = (time: number) => {
  const date = new Date(time);
  const isToday = date.toDateString() === new Date().toDateString();
  return date.toLocaleString('en-US', {
    ...(isToday ? {} : { weekday: 'short' }),
    hour: 'numeric',
    minute: 'numeric',
  });
};

/**
 * The stored snooze as the settings should show it: a timed snooze that has
 * run out, or none stored yet, is off.
 */
const activeSnooze = (snooze: number | null | undefined): number | null => {
  if (snooze === undefined || snooze === null) return null;
  if (snooze > 0 && snooze <= Date.now()) return null;
  return snooze;
};

const SettingInfo = ({
  title,
  label,
  children,
}: {
  title: React.ReactNode;
  /** Accessible name of the info button. */
  label: string;
  children: React.ReactNode;
}) => (
  <InfoIcon label={label}>
    <h4 className="mb-1 font-medium leading-none">{title}</h4>
    {children}
  </InfoIcon>
);

const InfoText = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <p
    className={cn(
      'text-sm font-normal leading-tight text-muted-foreground',
      className
    )}
  >
    {children}
  </p>
);

/** A setting with its label (and extras on the right) above the control. */
const SettingRow = ({
  id,
  label,
  extra,
  children,
}: {
  id: string;
  label: string;
  extra: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="space-y-2">
    <Label htmlFor={id} className="flex justify-between gap-1">
      <span>{label}</span>
      {extra}
    </Label>
    {children}
  </div>
);

export default () => {
  const [config, setConfig] = useState<Config>(initalConfig);
  const [isConfigLoaded, setIsConfigLoaded] = useState(false);
  const [access, setAccess] = useState<WebsiteAccess>('all');
  const [snooze, setSnooze] = useState<number | null>(null);

  const defaultBalloon = new DefaultBalloon();
  const popSound = defaultBalloon.popSound;
  popSound.src = defaultBalloon.popSoundUrl;

  const updateConfig = async <K extends keyof Config>(
    key: K,
    value: Config[K]
  ) => {
    const stored = await storage.sync.get('config');
    await storage.sync.set('config', { ...stored, [key]: value });
    setConfig((current) => ({ ...current, [key]: value }));
    log.debug(`Config ${key} changed to`, value);
  };

  const onPopVolumeChange = async (popVolume: number) => {
    // Play the pop sound first: Safari only allows it directly in the click.
    popSound.volume = popVolume / 100;
    popSound.play();
    await updateConfig('popVolume', popVolume);
  };

  const onShowBadgeChange = async (checked: boolean | 'indeterminate') => {
    await updateConfig('showBadge', checked === true);
    await sendMessage({ action: 'refreshBadge' });
  };

  const onGrantOriginPermissionClick = async () => {
    await askOriginPermissions();
    setAccess(await browserCompatibility.getWebsiteAccess());
  };

  const handleSnoozeChange = async (selectedDuration: string) => {
    const duration =
      selectedDuration === 'null' ? null : Number(selectedDuration);
    const snoozeEnd =
      duration === null ? null : duration > 0 ? Date.now() + duration : -1;
    setSnooze(snoozeEnd);
    await storage.sync.set('snooze', snoozeEnd);
    log.debug('Snooze changed to', snoozeEnd);
  };

  const renderSnoozeStatus = () => {
    if (snooze !== null && snooze > 0) {
      return <>Snoozed until {formatTime(snooze)}</>;
    } else if (snooze === -1) {
      return <>Snoozed until you turn it back on</>;
    }
    return <>Snooze is off</>;
  };

  useEffect(() => {
    const loadConfig = async () => {
      // The config is only stored once the background setup has succeeded.
      setConfig({ ...initalConfig, ...(await storage.sync.get('config')) });
      setAccess(await browserCompatibility.getWebsiteAccess());
      setSnooze(activeSnooze(await storage.sync.get('snooze')));
      setIsConfigLoaded(true);
    };

    loadConfig();

    // Granting permissions elsewhere (e.g. from the header message) must
    // hide the button here right away.
    const refreshPermissions = async () =>
      setAccess(await browserCompatibility.getWebsiteAccess());
    browser.permissions.onAdded.addListener(refreshPermissions);
    browser.permissions.onRemoved.addListener(refreshPermissions);
    return () => {
      browser.permissions.onAdded.removeListener(refreshPermissions);
      browser.permissions.onRemoved.removeListener(refreshPermissions);
    };
  }, []);

  return (
    <div className="grid gap-4">
      {!isConfigLoaded ? (
        <Skeleton className="h-[62px] w-full" />
      ) : (
        <SettingRow
          id="setting-snooze"
          label="Snooze Balloon Spawn"
          extra={
            <SettingInfo title="Snooze Balloon Spawn" label="About snooze">
              <InfoText>
                Set how long to pause the balloon appearances. During this
                snooze period, no new balloons will spawn on your screen.
              </InfoText>
              <InfoText className="pt-1 font-medium">
                {renderSnoozeStatus()}
              </InfoText>
            </SettingInfo>
          }
        >
          <Select
            onValueChange={handleSnoozeChange}
            defaultValue={
              snooze === null || snooze === -1 ? String(snooze) : undefined
            }
          >
            <SelectTrigger id="setting-snooze">
              <SelectValue
                placeholder={
                  snooze !== null && snooze > 0
                    ? `Snoozed until ${formatTime(snooze)}`
                    : 'Select a snooze duration'
                }
              />
            </SelectTrigger>
            <SelectContent>
              {SNOOZE_OPTIONS.map((option) => (
                <SelectItem key={option.label} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>
      )}
      <SettingRow
        id="setting-pop-volume"
        label="Pop Volume"
        extra={
          <span className="flex gap-2">
            <span>{config.popVolume}</span>
            <SettingInfo title="Pop Volume" label="About pop volume">
              <InfoText>
                The volume of the pop sound when a balloon is popped.
              </InfoText>
            </SettingInfo>
          </span>
        }
      >
        <Slider
          id="setting-pop-volume"
          aria-label="Pop volume"
          min={MIN_POP_VOLUME}
          max={MAX_POP_VOLUME}
          step={VOLUME_STEP}
          value={[config.popVolume]}
          onValueChange={(vals) => onPopVolumeChange(vals[0])}
        />
      </SettingRow>
      <SettingRow
        id="setting-spawn-rate"
        label="Spawn Rate"
        extra={
          <span className="flex gap-2">
            <span>x{config.spawnRate}</span>
            <SettingInfo title="Spawn Rate" label="About spawn rate">
              <InfoText>
                The rate at which balloons spawn. A lower value means fewer
                balloons will spawn.
              </InfoText>
            </SettingInfo>
          </span>
        }
      >
        <Slider
          id="setting-spawn-rate"
          aria-label="Spawn rate"
          min={MIN_SPAWN_RATE}
          max={MAX_SPAWN_RATE}
          step={SPAWN_RATE_STEP}
          value={[config.spawnRate]}
          onValueChange={(vals) => updateConfig('spawnRate', vals[0])}
        />
      </SettingRow>
      <div className="flex items-center justify-between gap-1">
        <Label htmlFor="setting-full-screen-video">
          Full-Screen Video Spawn
        </Label>
        <span className="flex gap-2">
          <Checkbox
            id="setting-full-screen-video"
            checked={config.fullScreenVideoSpawn}
            onCheckedChange={(val) =>
              updateConfig('fullScreenVideoSpawn', !!val)
            }
          />
          <SettingInfo
            title="Full-Screen Video Spawn"
            label="About full-screen video spawn"
          >
            <InfoText>
              Whether or not to spawn balloons in full-screen video players,
              like YouTube.
            </InfoText>
            <InfoText className="pt-1 font-medium">
              {config.fullScreenVideoSpawn ? (
                <>Balloons can spawn!</>
              ) : (
                <>Balloons will not spawn.</>
              )}
            </InfoText>
          </SettingInfo>
        </span>
      </div>
      <div className="flex items-center justify-between gap-1">
        <Label htmlFor="setting-show-badge">Show Pop Count on Icon</Label>
        <span className="flex gap-2">
          <Checkbox
            id="setting-show-badge"
            checked={config.showBadge !== false}
            onCheckedChange={onShowBadgeChange}
          />
          <SettingInfo
            title="Show Pop Count on Icon"
            label="About the pop count on the icon"
          >
            <InfoText>
              Whether to show how many balloons you popped on the Pop-a-loon
              icon in the toolbar.
            </InfoText>
          </SettingInfo>
        </span>
      </div>
      {/* Not allowed on every website yet; show the grant permission button */}
      {access !== 'all' && (
        <SettingRow
          id="setting-host-permission"
          label="Host Permission"
          extra={
            <SettingInfo
              label="About host permission"
              title={
                <>
                  Host Permission{' '}
                  <span className="text-xs text-red-500">*recommended</span>
                </>
              }
            >
              <InfoText>
                Pop-a-loon requires host permissions to function properly.
              </InfoText>
              {browserCompatibility.name === 'Safari' && (
                <InfoText className="pt-1">{safariAccessHelp}</InfoText>
              )}
            </SettingInfo>
          }
        >
          <span className="flex gap-2">
            <Button
              id="setting-host-permission"
              type="button"
              className="w-full"
              size={'sm'}
              onClick={onGrantOriginPermissionClick}
            >
              Grant permission
            </Button>
          </span>
        </SettingRow>
      )}
    </div>
  );
};
