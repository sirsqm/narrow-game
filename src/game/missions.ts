import type { Vector2 } from '../types';

export const jobs = [
  [
    'The Great Unban',
    'Meet Patch by the spawn terminal. A typo banned the entire welcome channel.',
    180,
    150,
    'Copy appeal key',
  ],
  [
    'The Great Unban',
    'Reach Mod HQ without stars. Who gets access to the appeal log?',
    805,
    420,
    'Publish it',
    'Seal the log',
  ],
  [
    'Touch Grass',
    'Pick up AFK Jay at the bus stop. First trip outside since the last patch.',
    765,
    940,
    'Start escort',
  ],
  [
    'Touch Grass',
    'Walk Jay to the park. Cars void his step counter.',
    480,
    480,
    'Plant a tree',
    'Sell the footage',
  ],
  ['The Nitro Heist', 'Recruit the night shift at the crossroads.', 1500, 1000, 'Hire crew'],
  [
    'The Nitro Heist',
    'Bring a getaway car to intercept the subscription truck.',
    2010,
    1500,
    'Take shipment',
  ],
  [
    'The Nitro Heist',
    'Lose the patrols and deliver the crates.',
    2400,
    1800,
    'Gift subscriptions',
    'Fence the loot',
  ],
  [
    'Ratio Wars',
    'Claim the relay for a faction. The winner controls the front page.',
    2810,
    1200,
    'Back Commons',
    'Back Syndicate',
  ],
  [
    'Server Shutdown',
    'Reach the uplink with no stars. Choose who holds the reboot key.',
    3370,
    1980,
    'Open the network',
    'Auction the key',
  ],
] as const;
export const sites = {
  Loft: { x: 180, y: 150 },
  Garage: { x: 805, y: 680 },
  Threads: { x: 805, y: 1120 },
};
export const encounters = [
  ['Robbery at the kiosk', 'Return the till', 'Keep the loot', 480, 480],
  ['Stranded driver', 'Push to safety', 'Strip for parts', 805, 860],
  ['Lost courier', 'Deliver the parcel', 'Sell the parcel', 1200, 1000],
] as const;
export function newCity() {
  return {
    stage: 0,
    rep: 0,
    bank: 0,
    loft: false,
    garage: false,
    style: '',
    hair: false,
    income: 0,
    event: -1,
    until: 20,
    feed: ['Patch: Check Jobs for your first assignment.'],
    pin: null as Vector2 | null,
    finale: '',
  };
}
export type City = ReturnType<typeof newCity>;
export const point = (row: readonly (string | number)[]) => ({ x: Number(row[2]), y: Number(row[3]) });
export const distance = (a: Vector2, b: Vector2) => Math.hypot(a.x - b.x, a.y - b.y);
export const eventPoint = (i: number) => ({ x: encounters[i][3], y: encounters[i][4] });
export function report(c: City, line: string) {
  return { ...c, feed: [line, ...c.feed].slice(0, 8) };
}
export function advance(c: City, rogue: boolean) {
  const job = jobs[c.stage];
  if (!job) return c;
  const rep = c.rep + (job[5] ? (rogue ? -1 : 1) : 0);
  const finale =
    c.stage !== jobs.length - 1
      ? ''
      : rep >= 3
        ? 'Public server • Jay opens a free community network.'
        : rep <= -3
          ? 'Paywall empire • Even the loading screen charges rent.'
          : 'Forked city • Two rival servers share a fragile truce.';
  return report(
    { ...c, stage: c.stage + 1, rep, finale, pin: null },
    finale || job[0] + ' • ' + (rogue ? job[5] : job[4]),
  );
}
export function requirement(stage: number, car: boolean, hot: boolean) {
  if ([1, 6, 8].includes(stage) && hot) return 'Lose your stars first';
  if (stage === 3 && car) return 'Exit your car';
  if (stage === 5 && !car) return 'Bring a car';
  return '';
}
