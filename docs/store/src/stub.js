/*
 * Stubs for rendering the real popup outside the extension, for store
 * screenshots. Load it before the popup bundle. It fakes the `chrome` APIs the
 * popup uses and answers backend requests with made-up players, so no real
 * usernames end up in the store images.
 *
 * Query parameters of the page that loads it:
 *   route=/general   open this popup page after load (clicks its header link)
 *   tab=Behaviour    then click the settings tab with this text
 *   snooze=1         show the balloons as snoozed until turned back on
 */
(function () {
  const params = new URLSearchParams(location.search);
  const now = Date.now();
  const day = 24 * 3600 * 1000;

  const me = {
    id: '6623b79f2fc0a498832e993d',
    username: 'Mila',
    email: '',
    count: 2483,
    createdAt: new Date(now - 140 * day).toISOString(),
    updatedAt: new Date(now).toISOString(),
  };

  const players = [
    ['skyhopper', 4210],
    ['PopQueen', 3874],
    ['tibo.b', 2961],
    ['Mila', 2483],
    ['ballonbaas', 2140],
    ['nina_k', 1792],
    ['Jules', 1515],
    ['Ari', 1288],
    ['bram.bxl', 1004],
    ['Noor', 877],
  ].map(([username, count], i) => ({
    ...me,
    id: username === 'Mila' ? me.id : 'f' + String(i).padStart(23, '0'),
    username,
    count,
  }));

  const scores = [
    ['default', 1652],
    ['christmas', 214],
    ['confetti', 168],
    ['splitter', 151],
    ['fast', 122],
    ['ghost', 97],
    ['bubble', 61],
    ['gold', 18],
  ].map(([name, count]) => ({ name, count }));

  // A month of pops with a weekly rhythm, so the chart looks lived in.
  const history = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now - (29 - i) * day);
    const wave =
      18 + 10 * Math.sin(i / 2.2) + (date.getDay() % 6 === 0 ? 14 : 0);
    const n = Math.round(wave + ((i * 37) % 11));
    return {
      date: date.toISOString(),
      pops: {
        default: Math.round(n * 0.62),
        confetti: Math.round(n * 0.08),
        splitter: Math.round(n * 0.08),
        christmas: Math.round(n * 0.14),
        gold: i % 9 === 0 ? 1 : 0,
      },
    };
  });

  const party = {
    name: 'Golden Guests',
    inviteCode: 'LOON-7K3Q',
    hostId: me.id,
    maxMembers: 6,
    seasonEndsAt: new Date(now + 3 * day).toISOString(),
    seasonCount: 412,
    members: [
      { id: 'a1', username: 'Sam', seasonCount: 168 },
      { id: me.id, username: 'Mila', seasonCount: 121 },
      { id: 'b1', username: 'Lien', seasonCount: 84 },
      { id: 'c1', username: 'Ruben', seasonCount: 39 },
    ],
  };

  const api = {
    '/status': { status: 'up', version: '1.0.0' },
    '/user': me,
    '/leaderboard': { user: me, rank: 4, topUsers: players },
    '/statistics': { totalPopped: 2483 },
    '/statistics/history': { history },
    '/statistics/scores': { scores },
    '/party': { party },
    '/party/invite-code': { party },
  };

  window.fetch = async (input) => {
    const path = new URL(String(input), location.href).pathname.replace(
      /^\/api/,
      ''
    );
    const key = path.startsWith('/user/') ? '/user' : path;
    const body = api[key] ?? {};
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const sync = {
    token: 'store-screenshot',
    user: me,
    accountInitialized: true,
    recoveryCodeSaved: true,
    // -1 is "until I turn it back on", which shows no clock time.
    snooze: params.get('snooze') ? -1 : null,
    config: {
      popVolume: 70,
      spawnRate: 1,
      fullScreenVideoSpawn: false,
      badge: { color: '#26282b', backgroundColor: '#7aa5eb' },
      spawnInterval: { min: 1000, max: 600000 },
    },
  };
  const local = {};

  const area = (data) => ({
    get(keys, cb) {
      const list =
        keys == null
          ? Object.keys(data)
          : Array.isArray(keys)
            ? keys
            : typeof keys === 'string'
              ? [keys]
              : Object.keys(keys);
      const out = {};
      for (const k of list) if (k in data) out[k] = data[k];
      cb && cb(out);
      return Promise.resolve(out);
    },
    set(items, cb) {
      Object.assign(data, items);
      cb && cb();
      return Promise.resolve();
    },
    remove(keys, cb) {
      for (const k of [].concat(keys)) delete data[k];
      cb && cb();
      return Promise.resolve();
    },
    clear(cb) {
      for (const k of Object.keys(data)) delete data[k];
      cb && cb();
      return Promise.resolve();
    },
  });

  const event = () => ({
    addListener() {},
    removeListener() {},
    hasListener() {
      return false;
    },
  });

  const manifest = {
    manifest_version: 3,
    name: 'Pop-a-loon',
    version: '1.25.0',
  };

  const api_ = {
    runtime: {
      id: 'store-screenshot',
      lastError: undefined,
      getManifest: () => manifest,
      getURL: (p) => '/dist/' + p,
      sendMessage(_msg, cb) {
        cb && cb(undefined);
        return Promise.resolve(undefined);
      },
      reload() {},
      onMessage: event(),
    },
    storage: {
      sync: area(sync),
      local: area(local),
      session: area({}),
      onChanged: event(),
    },
    permissions: {
      getAll(cb) {
        const all = { permissions: [], origins: ['https://*/*', 'http://*/*'] };
        cb && cb(all);
        return Promise.resolve(all);
      },
      contains(_p, cb) {
        cb && cb(true);
        return Promise.resolve(true);
      },
      request(_p, cb) {
        cb && cb(true);
        return Promise.resolve(true);
      },
      onAdded: event(),
      onRemoved: event(),
    },
    alarms: { onAlarm: event(), get: (_n, cb) => cb && cb(undefined) },
    tabs: { create() {}, query: (_q, cb) => cb && cb([]) },
  };

  // webextension-polyfill looks namespaces up with `in`. Answer only for the
  // ones above: a catch-all would also claim `__esModule`, and webpack would
  // then read the polyfill's (missing) default export.
  window.chrome = new Proxy(api_, {
    has: (t, p) => p in t,
    get: (t, p) => t[p],
  });

  // Open the requested popup page once the header has rendered.
  const route = params.get('route');
  const tab = params.get('tab');
  const steps = [];
  // The page links sit in the header's "Menu" dropdown; open it first.
  const menuLink = () => {
    const link = document.querySelector(`a[href="${route}"]`);
    if (link) return link;
    const menu = [...document.querySelectorAll('button')].find(
      (b) =>
        b.getAttribute('aria-label') === 'Menu' && b.dataset.state === 'closed'
    );
    menu && menu.click();
    return null;
  };
  // Opening a page leaves the dropdown open. Wait until it shows as open, then
  // close it the way a user would.
  const closeMenu = () =>
    document.querySelector('button[aria-label="Menu"][data-state="open"]');
  if (route) steps.push(menuLink, closeMenu);
  if (tab)
    steps.push(() =>
      [...document.querySelectorAll('button,[role="tab"]')].find(
        (b) => b.textContent.trim() === tab
      )
    );
  let tries = 0;
  const timer = setInterval(() => {
    const el = steps.length && steps[0]();
    if (el) {
      el.click();
      steps.shift();
    }
    if (!steps.length || ++tries > 200) clearInterval(timer);
  }, 50);
})();
