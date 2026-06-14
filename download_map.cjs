const https = require('https');
const fs = require('fs');
const path = require('path');

const url = 'https://cdn.jsdelivr.net/gh/apache/echarts@4.9.0/map/json/world.json';

console.log('Downloading world GeoJSON...');

https.get(url, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const geo = JSON.parse(data);
      const outPath = path.join(__dirname, 'src', 'data', 'world.json');
      fs.writeFileSync(outPath, JSON.stringify(geo));
      console.log('Saved world.json, features count:', geo.features.length);
    } catch (e) {
      console.error('Parse error:', e.message);
    }
  });
}).on('error', (e) => {
  console.error('Download error:', e.message);
  console.log('Will create fallback simplified GeoJSON...');
  createFallback();
});

function createFallback() {
  const fallback = {
    type: 'FeatureCollection',
    features: []
  };
  const countries = [
    { name: 'China', code: 'CN', coords: [[[73,18],[135,18],[135,54],[73,54],[73,18]]] },
    { name: 'United States', code: 'US', coords: [[[-125,24],[-66,24],[-66,50],[-125,50],[-125,24]]] },
    { name: 'India', code: 'IN', coords: [[[68,6],[98,6],[98,36],[68,36],[68,6]]] },
    { name: 'Japan', code: 'JP', coords: [[[129,31],[146,31],[146,46],[129,46],[129,31]]] },
    { name: 'Germany', code: 'DE', coords: [[[5,47],[15,47],[15,55],[5,55],[5,47]]] },
    { name: 'United Kingdom', code: 'GB', coords: [[[-8,50],[2,50],[2,59],[-8,59],[-8,50]]] },
    { name: 'France', code: 'FR', coords: [[[-5,42],[9,42],[9,51],[-5,51],[-5,42]]] },
    { name: 'Brazil', code: 'BR', coords: [[[-74,-34],[-34,-34],[-34,6],[-74,6],[-74,-34]]] },
    { name: 'Italy', code: 'IT', coords: [[[6,36],[19,36],[19,48],[6,48],[6,36]]] },
    { name: 'Canada', code: 'CA', coords: [[[-141,41],[-52,41],[-52,84],[-141,84],[-141,41]]] },
    { name: 'Russia', code: 'RU', coords: [[[27,41],[180,41],[180,82],[27,82],[27,41]]] },
    { name: 'South Korea', code: 'KR', coords: [[[124,33],[132,33],[132,43],[124,43],[124,33]]] },
    { name: 'Australia', code: 'AU', coords: [[[112,-44],[154,-44],[154,-10],[112,-10],[112,-44]]] },
    { name: 'Mexico', code: 'MX', coords: [[[-118,14],[-86,14],[-86,33],[-118,33],[-118,14]]] },
    { name: 'Spain', code: 'ES', coords: [[[-10,36],[4,36],[4,44],[-10,44],[-10,36]]] },
    { name: 'Indonesia', code: 'ID', coords: [[[94,-11],[141,-11],[141,6],[94,6],[94,-11]]] },
    { name: 'Netherlands', code: 'NL', coords: [[[3,50],[8,50],[8,54],[3,54],[3,50]]] },
    { name: 'Saudi Arabia', code: 'SA', coords: [[[34,16],[56,16],[56,32],[34,32],[34,16]]] },
    { name: 'Turkey', code: 'TR', coords: [[[26,35],[45,35],[45,42],[26,42],[26,35]]] },
    { name: 'Switzerland', code: 'CH', coords: [[[5,45],[11,45],[11,48],[5,48],[5,45]]] },
    { name: 'Sweden', code: 'SE', coords: [[[11,55],[25,55],[25,69],[11,69],[11,55]]] },
    { name: 'Poland', code: 'PL', coords: [[[14,49],[24,49],[24,55],[14,55],[14,49]]] },
    { name: 'Argentina', code: 'AR', coords: [[[-74,-56],[-53,-56],[-53,22],[-74,22],[-74,-56]]] },
    { name: 'South Africa', code: 'ZA', coords: [[[16,-35],[33,-35],[33,-22],[16,-22],[16,-35]]] },
    { name: 'Thailand', code: 'TH', coords: [[[97,5],[106,5],[106,21],[97,21],[97,5]]] },
    { name: 'Egypt', code: 'EG', coords: [[[24,22],[37,22],[37,32],[24,32],[24,22]]] },
    { name: 'Nigeria', code: 'NG', coords: [[[2,4],[15,4],[15,14],[2,14],[2,4]]] },
    { name: 'Vietnam', code: 'VN', coords: [[[102,8],[110,8],[110,24],[102,24],[102,8]]] },
    { name: 'Philippines', code: 'PH', coords: [[[116,4],[127,4],[127,20],[116,20],[116,4]]] },
    { name: 'Malaysia', code: 'MY', coords: [[[99,0],[120,0],[120,8],[99,8],[99,0]]] },
    { name: 'Singapore', code: 'SG', coords: [[[103,1],[105,1],[105,2],[103,2],[103,1]]] },
    { name: 'Norway', code: 'NO', coords: [[[4,57],[31,57],[31,71],[4,71],[4,57]]] },
    { name: 'Denmark', code: 'DK', coords: [[[8,54],[13,54],[13,58],[8,58],[8,54]]] },
    { name: 'Finland', code: 'FI', coords: [[[19,59],[32,59],[32,70],[19,70],[19,59]]] },
    { name: 'New Zealand', code: 'NZ', coords: [[[165,-48],[179,-48],[179,-34],[165,-34],[165,-48]]] },
    { name: 'Ireland', code: 'IE', coords: [[[-11,51],[-5,51],[-5,56],[-11,56],[-11,51]]] },
    { name: 'Ukraine', code: 'UA', coords: [[[22,44],[40,44],[40,53],[22,53],[22,44]]] },
    { name: 'Chile', code: 'CL', coords: [[[-76,-56],[-66,-56],[-66,-17],[-76,-17],[-76,-56]]] }
  ];

  countries.forEach(c => {
    fallback.features.push({
      type: 'Feature',
      properties: { name: c.name, adcode: c.code, ISO_A3: c.code },
      geometry: { type: 'Polygon', coordinates: [c.coords[0]] }
    });
  });

  const outPath = path.join(__dirname, 'src', 'data', 'world.json');
  fs.writeFileSync(outPath, JSON.stringify(fallback));
  console.log('Fallback world.json created with', fallback.features.length, 'countries');
}
