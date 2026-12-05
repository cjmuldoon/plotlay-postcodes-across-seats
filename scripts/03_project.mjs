// The example project (templates/postcodes-across-seats): Sydney's and Melbourne's federal seats (2024 boundaries) from
// Use boundaries, compared with their postcodes by Plotlay's connector (compare_boundaries, with_level poa: the overlap
// pieces shaded by how much of each postcode lies in each seat, the postcodes drawn as outlines on top, the table of
// shares by people from the precomputed pair), Sydney's state seats the same way, and the charts of how many postcodes
// lie wholly within one seat, nationally and by state (scripts/02_numbers.mjs, from the 2021 ABS mesh blocks).
//   node scripts/03_project.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { setup } from '../common/lib.mjs';
const [PL, B] = process.argv.slice(2);
const L = await setup(PL);
const A = await L.core('agent.js');
const p = A.newProject({ name: 'How many postcodes cross a seat line', lat: -33.85, lng: 151.0, basemap: 'quiet' });
p.id = 'p_postcodes_across_seats';
const pid = L.add(p);
const N = JSON.parse(fs.readFileSync(path.join(B, 'numbers.json'), 'utf8'));
const SYDV = [150.6, -34.2, 151.35, -33.55], MELV = [144.6, -38.15, 145.4, -37.55];
const out = {};
const cmp = async (set, view, name, oname) => {
    await L.call(pid, 'use_boundaries', { set, extent: { view }, name });
    const r = await L.call(pid, 'compare_boundaries', { layer: name, with_level: 'poa', name: oname });
    out[oname] = { method: r.method, pieces: r.pieces, pairs: r.pairs, weighted: r.weighted };
    console.log(oname, JSON.stringify(r).slice(0, 400));
    return r;
};
await cmp('au-ced-2024', SYDV, 'Federal seats, Sydney', 'Sydney: postcodes across federal seats');
await cmp('au-ced-2024', MELV, 'Federal seats, Melbourne', 'Melbourne: postcodes across federal seats');
await cmp('au-sed-2025', SYDV, 'State seats, Sydney', 'Sydney: postcodes across state seats');
fs.writeFileSync(path.join(B, 'data/compare_answers.json'), JSON.stringify(out, null, 1));
const chart = async (a) => { await L.call(pid, 'make_chart', a); return L.get(pid).charts.at(-1); };
const CR = 'Overlaps: Plotlay from ABS ASGS Edition 3 boundaries and the 2021 Census, CC BY 4.0';
const m = (src, title, sub) => ({ source: src, type: 'map', title, subtitle: sub, credit: CR, legendTitle: 'Share of the postcode in the seat' });
await chart({ ...m('Sydney: postcodes across federal seats', `${N.federal.by_state.NSW.share}% of NSW postcodes lie in one federal seat`, 'Sydney’s federal seats (2024 boundaries) cut by postcode: each piece shaded by how much of its postcode lies in that seat; postcodes outlined'), size: '16:9', map: { view: { center: [-33.84, 150.8], zoom: 9.7 } } });
await chart({ ...m('Sydney: postcodes across federal seats', 'Sydney’s postcodes', 'Shaded by each piece’s share of its postcode'), size: '1:1', map: { view: { center: [-33.95, 151.0], zoom: 9.3 } } });
await chart({ ...m('Melbourne: postcodes across federal seats', `${N.federal.by_state.VIC.share}% of Victorian postcodes lie in one federal seat`, 'Melbourne’s federal seats cut by postcode, shaded by each piece’s share of its postcode'), size: '16:9' });
await chart({ ...m('Melbourne: postcodes across federal seats', 'Melbourne’s postcodes', 'Shaded by each piece’s share of its postcode'), size: '1:1', map: { view: { center: [-37.95, 145.0], zoom: 9.2 } } });
// wholly within, by state, federal against state seats
const ST = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];
await L.call(pid, 'add_table', { name: 'Postcodes wholly within one seat', csv: ['state,Federal seats (2024),State seats (2025)', `Australia,${N.federal.share},${N.state.share}`, ...ST.map((s) => `${s},${N.federal.by_state[s].share},${N.state.by_state[s].share}`)].join('\n'), source: 'Share of postal areas wholly within one electorate, by 2021 ABS mesh blocks; a postcode across a state border counts once in each state' });
const bars = { source: 'Postcodes wholly within one seat', type: 'bar', x: 'state', y: ['Federal seats (2024)', 'State seats (2025)'], title: `${N.federal.share}% of postcodes lie in one federal seat, ${N.state.share}% in one state seat`, subtitle: 'Share of postcodes wholly within one electorate, by state', format: { decimals: 1, suffix: '%' }, sort: 'none', credit: CR, xLabel: 'Postcodes wholly within one seat', yMax: 100 };
await chart({ ...bars, size: '16:9' });
await chart({ ...bars, size: '1:1', title: `${N.federal.share}% in one federal seat, ${N.state.share}% in one state seat` });
// people in a postcode that crosses a line
await L.call(pid, 'add_table', { name: 'People in a split postcode', csv: ['state,Federal seats (2024),State seats (2025)', `Australia,${N.federal.people_split_pct},${N.state.people_split_pct}`, ...ST.map((s) => `${s},${N.federal.by_state[s].people_split_pct},${N.state.by_state[s].people_split_pct}`)].join('\n'), source: '2021 Census people living in a postcode that more than one electorate shares' });
const pb = { source: 'People in a split postcode', type: 'bar', x: 'state', y: ['Federal seats (2024)', 'State seats (2025)'], title: `${N.federal.people_split_pct}% of people live in a postcode split between federal seats`, subtitle: 'Share of 2021 Census people whose postcode more than one seat shares, by state', format: { decimals: 1, suffix: '%' }, sort: 'none', credit: CR, xLabel: 'People in a split postcode', yMax: 100 };
await chart({ ...pb, size: '16:9' });
await chart({ ...pb, size: '1:1', title: `${N.federal.people_split_pct}% of people live in a split postcode` });
// the worked example: one postcode, three seats
const ex = N.federal.three_way[0];
await L.call(pid, 'add_table', { name: `Postcode ${ex.pc}`, csv: ['seat,people,share', ...ex.seats.map((s) => `${s.name},${s.persons},${s.pct}`)].join('\n'), source: '2021 Census people in the mesh blocks of the postal area in each federal seat (2024 boundaries)' });
const eb = { source: `Postcode ${ex.pc}`, type: 'bar', x: 'seat', y: ['share'], title: `Postcode ${ex.pc}: ${ex.persons.toLocaleString('en-AU')} people in three seats`, subtitle: `Share of the people of postal area ${ex.pc} (Blacktown and around, western Sydney) in each federal seat, 2024 boundaries`, format: { decimals: 1, suffix: '%' }, sort: 'desc', credit: CR, xLabel: 'Share of the postcode’s people', colour: { by: 'single' }, highlight: [ex.seats[0].name] };
await chart({ ...eb, size: '16:9' });
await chart({ ...eb, size: '1:1', title: `${ex.pc}: one postcode, three seats` });
const q = L.get(pid);
// the postcode outline layers compare_boundaries loaded, named for what they cover
const PCN = { Postcodes: 'Postcodes, Sydney (federal)', 'Postcodes 2': 'Postcodes, Melbourne', 'Postcodes 3': 'Postcodes, Sydney (state)' };
for (const dl of q.dataLayers) if (PCN[dl.name]) { const l = q.layers.find((x) => x.id === dl.layerId); dl.name = PCN[dl.name]; if (l) l.name = 'Data: ' + dl.name; }
q.view = { center: [-33.85, 151.0], zoom: 10 };
// only Sydney's federal overlap shown at first
for (const dl of q.dataLayers) { const l = q.layers.find((x) => x.id === dl.layerId); if (l) l.visible = /^Sydney: postcodes across federal/.test(dl.name) || dl.name === 'Postcodes, Sydney (federal)'; }
console.log(L.saveTemplate(pid, 'postcodes-across-seats'));
