const fs = require('fs');
const path = require('path');

const countries = [
  { code: 'CN', base: { pop: 1262645, gdp: 1205, life: 71.4, area: 9596961 } },
  { code: 'US', base: { pop: 282398, gdp: 10252, life: 76.8, area: 9833520 } },
  { code: 'IN', base: { pop: 1059634, gdp: 468, life: 62.7, area: 3287263 } },
  { code: 'JP', base: { pop: 126776, gdp: 4887, life: 81.2, area: 377975 } },
  { code: 'DE', base: { pop: 82188, gdp: 1948, life: 78.2, area: 357114 } },
  { code: 'GB', base: { pop: 58893, gdp: 1656, life: 77.7, area: 243610 } },
  { code: 'FR', base: { pop: 60876, gdp: 1364, life: 79.1, area: 643801 } },
  { code: 'BR', base: { pop: 175286, gdp: 655, life: 70.5, area: 8515767 } },
  { code: 'IT', base: { pop: 57036, gdp: 1140, life: 79.9, area: 301340 } },
  { code: 'CA', base: { pop: 30686, gdp: 742, life: 79.0, area: 9984670 } },
  { code: 'RU', base: { pop: 146599, gdp: 278, life: 65.3, area: 17098242 } },
  { code: 'KR', base: { pop: 47008, gdp: 561, life: 76.0, area: 100210 } },
  { code: 'AU', base: { pop: 19153, gdp: 399, life: 79.6, area: 7692024 } },
  { code: 'MX', base: { pop: 98899, gdp: 683, life: 74.8, area: 1964375 } },
  { code: 'ES', base: { pop: 40594, gdp: 597, life: 79.0, area: 505992 } },
  { code: 'ID', base: { pop: 214072, gdp: 171, life: 66.4, area: 1904569 } },
  { code: 'NL', base: { pop: 15922, gdp: 426, life: 78.3, area: 41543 } },
  { code: 'SA', base: { pop: 21312, gdp: 189, life: 72.5, area: 2149690 } },
  { code: 'TR', base: { pop: 64463, gdp: 271, life: 70.7, area: 783562 } },
  { code: 'CH', base: { pop: 7160, gdp: 278, life: 80.1, area: 41285 } },
  { code: 'SE', base: { pop: 8853, gdp: 263, life: 79.8, area: 450295 } },
  { code: 'PL', base: { pop: 38671, gdp: 172, life: 73.7, area: 312696 } },
  { code: 'AR', base: { pop: 36871, gdp: 317, life: 74.0, area: 2780400 } },
  { code: 'ZA', base: { pop: 44968, gdp: 151, life: 57.2, area: 1221037 } },
  { code: 'TH', base: { pop: 61411, gdp: 126, life: 71.0, area: 513120 } },
  { code: 'EG', base: { pop: 69580, gdp: 104, life: 68.5, area: 1002450 } },
  { code: 'NG', base: { pop: 124844, gdp: 47, life: 47.1, area: 923768 } },
  { code: 'VN', base: { pop: 79910, gdp: 37, life: 71.2, area: 331212 } },
  { code: 'PH', base: { pop: 77958, gdp: 83, life: 69.5, area: 300000 } },
  { code: 'MY', base: { pop: 23174, gdp: 93, life: 72.9, area: 330803 } },
  { code: 'SG', base: { pop: 4028, gdp: 96, life: 77.8, area: 733 } },
  { code: 'NO', base: { pop: 4487, gdp: 171, life: 78.9, area: 385207 } },
  { code: 'DK', base: { pop: 5337, gdp: 163, life: 77.3, area: 42933 } },
  { code: 'FI', base: { pop: 5179, gdp: 135, life: 77.8, area: 338424 } },
  { code: 'NZ', base: { pop: 3858, gdp: 56, life: 78.3, area: 268021 } },
  { code: 'IE', base: { pop: 3804, gdp: 102, life: 76.8, area: 70273 } },
  { code: 'UA', base: { pop: 49583, gdp: 32, life: 67.9, area: 603500 } },
  { code: 'CL', base: { pop: 15479, gdp: 77, life: 76.1, area: 756102 } }
];

const years = [];
for (let y = 2000; y <= 2023; y++) years.push(y);
const N = years.length;

function lerp(a, b, t) { return a + (b - a) * t; }
function generateSeries(base2000, base2023, volatility = 0.02) {
  const arr = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const trend = lerp(base2000, base2023, t);
    const noise = 1 + (Math.sin(i * 1.7) * 0.5 + Math.cos(i * 0.9) * 0.5) * volatility;
    arr.push(+(trend * noise).toFixed(base2000 < 100 ? 2 : 0));
  }
  return arr;
}

const result = { years, data: {} };

countries.forEach(c => {
  const b = c.base;
  const popGrowth = 1 + (Math.random() * 0.4 + 0.1);
  const gdpGrowth = 1 + (Math.random() * 3 + 1);
  const lifeGrowth = 1 + (Math.random() * 0.06 + 0.02);

  const pop2023 = +(b.pop * popGrowth).toFixed(0);
  const gdp2023 = +(b.gdp * gdpGrowth).toFixed(0);
  const life2023 = +(b.life * lifeGrowth).toFixed(2);

  const popSeries = generateSeries(b.pop, pop2023, 0.005);
  const gdpSeries = generateSeries(b.gdp, gdp2023, 0.04);
  const lifeSeries = generateSeries(b.life, life2023, 0.003);

  result.data[c.code] = {
    population: popSeries,
    gdp: gdpSeries,
    lifeExpectancy: lifeSeries
  };
});

const outPath = path.join(__dirname, 'src', 'data', 'metrics.json');
fs.writeFileSync(outPath, JSON.stringify(result, null, 0));
console.log('Generated metrics.json with', Object.keys(result.data).length, 'countries,', N, 'years');
