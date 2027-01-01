import { useState } from 'react';
import {
  City,
  jobs,
  advance,
  point,
  distance,
  requirement,
  sites,
  encounters,
  eventPoint,
  report,
} from '../game/missions';
import type { Vector2, Car } from '../types';
import type { WorldRuntime } from '../game/world';
import { CityMap } from './Minimap';
import { INTERACTIVES } from '../world/interactives';

interface Props {
  city: City;
  gold: number;
  pos: Vector2;
  world: WorldRuntime;
  car: Car | null;
  close: () => void;
  change: (city: City, cost?: number, heal?: boolean) => void;
}
export function Phone({ city: c, gold, pos, world, car, close, change }: Props) {
  const [tab, select] = useState('Jobs');
  const job = jobs[c.stage],
    event = encounters[c.event];
  const need = requirement(c.stage, !!car, !!world.wanted.level);
  const route = (label: string, p: Vector2) => (
    <button
      onClick={() => {
        change({ ...c, pin: p });
        close();
      }}
    >
      ↗ {label} · {Math.round(distance(pos, p))} px
    </button>
  );
  const near = (p: Vector2) => distance(pos, p) < 115;
  const transaction = (label: string, cost: number, patch: Partial<City>, action?: () => void) => (
    <button
      disabled={gold < cost}
      onClick={() => {
        action?.();
        change(report({ ...c, ...patch }, label), cost);
      }}
    >
      {label} · {cost} G
    </button>
  );
  const vehicle = car ?? world.drivableCarAt(pos, { x: 30, y: 30 }, 110);
  return (
    <div className="phoneShade">
      <section className="phone" role="dialog" aria-label="City phone">
        <header>
          <b>ARROW / 01</b> {gold} G <button onClick={close}>Close ×</button>
        </header>
        <nav>
          {['Jobs', 'GPS', 'Bank', 'City', 'DMs', 'Feed'].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => select(t)}>
              {t}
            </button>
          ))}
        </nav>
        <article key={tab}>
          {tab === 'Jobs' && (
            <>
              <small>
                Commons {Math.max(0, c.rep)} · Syndicate {Math.max(0, -c.rep)}
              </small>
              {job ? (
                <>
                  <h2>{job[0]}</h2>
                  <p>{job[1]}</p>
                  {route('Track objective', point(job))}
                  {near(point(job)) &&
                    (need ? (
                      <p>{need}</p>
                    ) : (
                      job.slice(4).map((label, i) => (
                        <button
                          key={label}
                          onClick={() => {
                            if (c.stage === 5 || i) world.commitCrime(job[0], 0.35);
                            change(advance(c, !!i), i ? -45 : -30);
                          }}
                        >
                          {label} +{i ? 45 : 30} G
                        </button>
                      ))
                    ))}
                </>
              ) : (
                <>
                  <h2>Server Shutdown</h2>
                  <p>{c.finale}</p>
                </>
              )}
              {event && (
                <>
                  <h2>{event[0]}</h2>
                  {route('Street call · ' + c.until + 's', eventPoint(c.event))}
                  {near(eventPoint(c.event)) &&
                    [1, 2].map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          if (n === 2) world.commitCrime(event[2], 0.25);
                          change(
                            report(
                              { ...c, event: -1, until: 35, rep: c.rep + (n === 1 ? 1 : -1) },
                              String(event[n]),
                            ),
                            n === 1 ? -15 : -25,
                          );
                        }}
                      >
                        {event[n]}
                      </button>
                    ))}
                </>
              )}
            </>
          )}
          {tab === 'GPS' && (
            <>
              <CityMap
                city={c}
                pos={pos}
                police={[...world.police, ...world.patrol]}
                pin={(pin) => change({ ...c, pin })}
              />
              <p>Tap to pin • cyan you / blue police / amber job / pink event / green services</p>
              <button onClick={() => change({ ...c, pin: null })}>Clear pin</button>
              {INTERACTIVES.filter((i) => i.interactiveKind === 'merchant').map((i) => (
                <div key={i.id}>{route(i.name, i.pos)}</div>
              ))}
            </>
          )}
          {tab === 'Bank' && (
            <>
              <h2>Vault · {c.bank} G</h2>
              <p>Protected from fines. Rental deposits every minute of play.</p>
              <button disabled={!gold} onClick={() => change({ ...c, bank: c.bank + gold }, gold)}>
                Deposit wallet
              </button>
              <button disabled={!c.bank} onClick={() => change({ ...c, bank: 0 }, -c.bank)}>
                Withdraw balance
              </button>
            </>
          )}
          {tab === 'City' && (
            <>
              <h2>Loft • +5 G/min</h2>
              {route('Loft', sites.Loft)}
              {near(sites.Loft) &&
                (c.loft ? (
                  <button onClick={() => change(c, 0, true)}>Rest • full HP</button>
                ) : (
                  transaction('Buy safehouse', 50, { loft: true })
                ))}
              <h2>Garage • +10 G/min</h2>
              {route('Garage', sites.Garage)}
              {near(sites.Garage) &&
                !c.garage &&
                transaction('Buy garage', c.rep <= -2 ? 45 : 90, { garage: true })}
              {vehicle &&
                (vehicle.condition ?? 100) < 100 &&
                transaction(
                  near(sites.Garage) ? 'Repair' : 'Mobile repair',
                  c.rep >= 2 ? 0 : near(sites.Garage) ? (c.garage ? 0 : 5) : 15,
                  {},
                  () => (vehicle.condition = 100),
                )}
              <h2>Threads</h2>
              {route('Clothing & hair', sites.Threads)}
              {near(sites.Threads) && (
                <>
                  {transaction('Change hairstyle', 3, { hair: !c.hair })}
                  {transaction('Lagoon jacket', 5, { style: '#19e4cb' })}
                  {c.stage >= 4 ? (
                    transaction('Sunset jacket', 5, { style: '#ff644e' })
                  ) : (
                    <p>Complete Touch Grass to unlock Sunset.</p>
                  )}
                </>
              )}
            </>
          )}
          {tab === 'DMs' && (
            <>
              <h2>Direct messages</h2>
              <p>
                Patch • Tap Track objective, follow the dotted line and reopen Jobs at the marker. Buildings
                break police sight.
              </p>
              {c.stage >= 2 && (
                <p>Jay • You made my first trip outdoors possible. I left my lucky jacket at Threads.</p>
              )}
              {c.stage >= 5 && (
                <p>
                  Night shift • We cut the tracker. Use W/S for throttle and A/D to steer. Grab the crates
                  from a car, then lose the stars.
                </p>
              )}
              {c.rep >= 2 && <p>Commons • Our volunteers cover your mobile repairs.</p>}
              {c.rep <= -2 && <p>Syndicate • The garage is yours for half price. We were never here.</p>}
              {c.finale && <p>Patch • {c.finale}</p>}
            </>
          )}
          {tab === 'Feed' && (
            <>
              <h2>#town-square</h2>
              {c.feed.map((line, i) => (
                <p key={i}>
                  @{i % 2 ? 'LocalLurker' : 'Patch'} / {line}
                </p>
              ))}
            </>
          )}
        </article>
      </section>
    </div>
  );
}
