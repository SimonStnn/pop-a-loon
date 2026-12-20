import React, { useEffect, useState } from 'react';
import browser, { type Permissions } from 'webextension-polyfill';
import { Default as DefaultBalloon } from '@/balloons';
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
import { askOriginPermissions, cn } from '@/utils';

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

const formatTime = (time: number) =>
  new Date(time).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: 'numeric',
  });

const SettingInfo = ({
  title,
  children,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
}) => (
  <InfoIcon>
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
  const [permissions, setPermissions] = useState<Permissions.AnyPermissions>(
    {}
  );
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
    await updateConfig('popVolume', popVolume);
    // Play the pop sound
    popSound.volume = popVolume / 100;
    popSound.play();
  };

  const onGrantOriginPermissionClick = async () => {
    await askOriginPermissions();
    setPermissions(await browser.permissions.getAll());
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
      return <>Snoozed until you turn it back off</>;
    }
    return <>Snooze is off</>;
  };

  useEffect(() => {
    const loadConfig = async () => {
      setConfig(await storage.sync.get('config'));
      setPermissions(await browser.permissions.getAll());
      setSnooze(await storage.sync.get('snooze'));
      setIsConfigLoaded(true);
    };

    loadConfig();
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
            <SettingInfo title="Snooze Baloon Spawn">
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
            <SettingInfo title="Pop Volume">
              <InfoText>
                The volume of the pop sound when a balloon is popped.
              </InfoText>
            </SettingInfo>
          </span>
        }
      >
        <Slider
          id="setting-pop-volume"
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
            <SettingInfo title="Spawn Rate">
              <InfoText>
                The rate at which balloons spawn. A lower value means less
                balloons will spawn.
              </InfoText>
            </SettingInfo>
          </span>
        }
      >
        <Slider
          id="setting-spawn-rate"
          min={MIN_SPAWN_RATE}
          max={MAX_SPAWN_RATE}
          step={SPAWN_RATE_STEP}
          value={[config.spawnRate]}
          onValueChange={(vals) => updateConfig('spawnRate', vals[0])}
        />
      </SettingRow>
      <div className="flex justify-between gap-1 space-y-2">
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
          <SettingInfo title="Fullscreen video spawn">
            <InfoText>
              Weither or not to spawn balloons in fullscreen video players, like
              youtube.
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
      {/* If the user hasn't granted the host permissions; show the grant permission button */}
      {permissions.origins?.length === 0 && (
        <SettingRow
          id="setting-host-permission"
          label="Host Permission"
          extra={
            <SettingInfo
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
