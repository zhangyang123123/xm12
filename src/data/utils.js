import countriesData from './countries.json';
import metricsData from './metrics.json';

export const INDICATORS = {
  population: {
    key: 'population',
    label: '人口总量',
    unit: '万人',
    formatter: (v) => (v >= 10000 ? (v / 10000).toFixed(2) + '亿' : v.toLocaleString() + '万'),
    colorRange: ['#0a1628', '#1e40af', '#3b82f6', '#60a5fa', '#93c5fd']
  },
  density: {
    key: 'density',
    label: '人口密度',
    unit: '人/km²',
    formatter: (v) => v.toFixed(1) + ' 人/km²',
    colorRange: ['#0a1628', '#065f46', '#10b981', '#34d399', '#6ee7b7']
  },
  gdp: {
    key: 'gdp',
    label: 'GDP 总量',
    unit: '亿美元',
    formatter: (v) => (v >= 10000 ? (v / 10000).toFixed(2) + '万亿' : v.toLocaleString() + '亿'),
    colorRange: ['#0a1628', '#7c2d12', '#ea580c', '#fb923c', '#fdba74']
  },
  gdpPerCapita: {
    key: 'gdpPerCapita',
    label: '人均 GDP',
    unit: '美元',
    formatter: (v) => '$' + v.toLocaleString(undefined, { maximumFractionDigits: 0 }),
    colorRange: ['#0a1628', '#581c87', '#a855f7', '#c084fc', '#d8b4fe']
  },
  lifeExpectancy: {
    key: 'lifeExpectancy',
    label: '预期寿命',
    unit: '岁',
    formatter: (v) => v.toFixed(1) + ' 岁',
    colorRange: ['#0a1628', '#831843', '#ec4899', '#f472b6', '#f9a8d4']
  }
};

export const INDICATOR_KEYS = Object.keys(INDICATORS);

export const NAME_MAP = {
  'South Korea': 'Korea',
  'Korea': 'South Korea'
};

export const YEARS = metricsData.years;
export const COUNTRIES = countriesData.countries;

export const nameToGeoName = (name) => NAME_MAP[name] || name;
export const geoNameToName = (name) => NAME_MAP[name] || name;

const codeToCountry = {};
const nameToCountry = {};
COUNTRIES.forEach(c => {
  codeToCountry[c.code] = c;
  nameToCountry[c.name] = c;
  const mapped = NAME_MAP[c.name];
  if (mapped) nameToCountry[mapped] = c;
});

export { codeToCountry, nameToCountry };

export function getCountryByGeoName(geoName) {
  return nameToCountry[geoName];
}

export function getCountryByCode(code) {
  return codeToCountry[code];
}

export function getRawValue(countryCode, indicatorKey, yearIdx) {
  const m = metricsData.data[countryCode];
  if (!m) return null;
  const country = codeToCountry[countryCode];
  if (indicatorKey === 'population') return m.population[yearIdx];
  if (indicatorKey === 'gdp') return m.gdp[yearIdx];
  if (indicatorKey === 'lifeExpectancy') return m.lifeExpectancy[yearIdx];
  if (indicatorKey === 'density') {
    const pop = m.population[yearIdx];
    return +(pop * 10000 / country.area).toFixed(2);
  }
  if (indicatorKey === 'gdpPerCapita') {
    const gdp = m.gdp[yearIdx];
    const pop = m.population[yearIdx];
    return +(gdp * 100000000 / (pop * 10000)).toFixed(0);
  }
  return null;
}

export function getSeries(countryCode, indicatorKey, yearRange) {
  const years = yearRange || YEARS;
  const startIdx = YEARS.indexOf(years[0]);
  const series = [];
  for (let i = 0; i < years.length; i++) {
    series.push(getRawValue(countryCode, indicatorKey, startIdx + i));
  }
  return series;
}

export function getYearValues(indicatorKey, yearIdx) {
  const result = [];
  COUNTRIES.forEach(c => {
    const v = getRawValue(c.code, indicatorKey, yearIdx);
    if (v != null) {
      result.push({
        name: nameToGeoName(c.name),
        nameCn: c.nameCn,
        code: c.code,
        value: v
      });
    }
  });
  return result;
}

export function getRank(countryCode, indicatorKey, yearIdx) {
  const values = getYearValues(indicatorKey, yearIdx);
  values.sort((a, b) => b.value - a.value);
  const idx = values.findIndex(v => v.code === countryCode);
  return idx >= 0 ? idx + 1 : null;
}

export function getValueRange(indicatorKey) {
  let min = Infinity;
  let max = -Infinity;
  for (let yi = 0; yi < YEARS.length; yi++) {
    const vals = getYearValues(indicatorKey, yi);
    vals.forEach(v => {
      if (v.value < min) min = v.value;
      if (v.value > max) max = v.value;
    });
  }
  return { min, max };
}
