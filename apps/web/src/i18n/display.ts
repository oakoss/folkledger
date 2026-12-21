type Display = {
  language: string;
  region: string;
  timeZone: string;
  calendar: string;
  measurement: 'metric' | 'us' | 'uk';
};
type Choices = { [K in keyof Display]?: Display[K] | 'follow-device' };
type Preferences = {
  document?: Choices;
  device?: Choices;
  account?: Choices;
  installation?: Choices;
  system?: Partial<Display>;
};

const fallback: Display = {
  language: 'en',
  region: 'en-US',
  timeZone: 'UTC',
  calendar: 'gregory',
  measurement: 'metric',
};

export function resolveDisplay(options: Preferences = {}): Display {
  function resolve<K extends keyof Display>(key: K): Display[K] {
    const detected = options.system?.[key] || fallback[key];
    for (const layer of [
      options.document,
      options.device,
      options.account,
      options.installation,
    ]) {
      const value = layer?.[key];
      if (value === 'follow-device') return detected;
      if (value) return value as Display[K];
    }
    return detected;
  }
  let timeZone = resolve('timeZone');
  try {
    new Intl.DateTimeFormat('en', { timeZone });
  } catch {
    timeZone = 'UTC';
  }
  return {
    language: resolve('language'),
    region: resolve('region'),
    timeZone,
    calendar: resolve('calendar'),
    measurement: resolve('measurement'),
  };
}

export const initialDisplay = resolveDisplay();
