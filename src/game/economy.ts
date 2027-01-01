import { City, report, encounters } from './missions';
export function tickCity(city: City, random = Math.random) {
  let c = { ...city, income: city.income + 1, until: city.until - 1 };
  if (c.income >= 60) {
    c.income = 0;
    c.bank += Number(c.loft) * 5 + Number(c.garage) * 10;
  }
  if (c.until <= 0) {
    c.event = c.event < 0 ? Math.floor(random() * encounters.length) : -1;
    c.until = c.event < 0 ? 30 : 120;
    if (c.event >= 0) c = report(c, 'Dispatch • ' + encounters[c.event][0]);
  }
  return c;
}
