// How many postcodes cross a seat line: the share of postal areas wholly within one federal electorate (2024 boundaries)
// and one state electorate (2025 boundaries), nationally and by state, from the 2021 ABS mesh block evidence Plotlay's
// alignment uses (src/core/align.js: buildLookup, whollyShare; a postcode across a state border counts once in each
// state). Also the people in split postcodes, and the worked example: a postcode split three ways.
//   node scripts/02_numbers.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [PL, B] = process.argv.slice(2);
const AL = await import(pathToFileURL(path.join(PL, 'src/core/align.js')).href);
const R = (f) => fs.readFileSync(path.join(B, 'raw', f), 'utf8');
const out = { federal: {}, state: {} };
const STATES = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];
for (const [k, f] of [['federal', 'au-asgs3-poa__au-ced-2024.csv'], ['state', 'au-asgs3-poa__au-sed-2025.csv']]) {
    const ev = AL.evidenceFromCsv(R(f));
    const look = AL.buildLookup(ev, { weight: 'persons', kind: 'postcode' });
    const all = AL.whollyShare(look);
    let ppl = 0, pplSplit = 0, three = 0;
    for (const e of look.values()) { if (e.merged) continue; const p = ev.filter(() => false); }
    // people: summed from the evidence rows per postcode and state
    const byKey = new Map();
    for (const r of ev) { const key = `${r.state}|${r.src}`; if (!byKey.has(key)) byKey.set(key, { state: r.state, pc: r.src, persons: 0, seats: [] }); const x = byKey.get(key); x.persons += r.persons; x.seats.push({ code: r.tgt, name: r.tgt_name, persons: r.persons, blocks: r.blocks }); }
    const st = {};
    for (const s of STATES) { const w = AL.whollyShare(look, { state: s }); st[s] = { postcodes: w.sources, wholly: w.wholly, share: +(w.share * 100).toFixed(1), people: 0, people_split: 0 }; }
    for (const x of byKey.values()) { ppl += x.persons; const split = x.seats.length > 1; if (split) pplSplit += x.persons; if (x.seats.length >= 3) three++; if (st[x.state]) { st[x.state].people += x.persons; if (split) st[x.state].people_split += x.persons; } }
    for (const s of STATES) st[s].people_split_pct = +(st[s].people_split / st[s].people * 100).toFixed(1);
    out[k] = { set: k === 'federal' ? 'au-ced-2024' : 'au-sed-2025', postcodes: all.sources, wholly: all.wholly, share: +(all.share * 100).toFixed(1), people: ppl, people_split: pplSplit, people_split_pct: +(pplSplit / ppl * 100).toFixed(1), three_or_more: three, by_state: st,
        most_split: [...byKey.values()].sort((a, b) => b.seats.length - a.seats.length || b.persons - a.persons).slice(0, 12).map((x) => ({ pc: x.pc, state: x.state, persons: x.persons, seats: x.seats.sort((a, b) => b.persons - a.persons).map((s) => `${s.name} ${(s.persons / x.persons * 100).toFixed(1)}%`) })),
        three_way: [...byKey.values()].filter((x) => x.seats.length === 3 && x.seats.every((s) => s.persons / x.persons >= 0.15)).sort((a, b) => b.persons - a.persons).slice(0, 10).map((x) => ({ pc: x.pc, state: x.state, persons: x.persons, seats: x.seats.sort((a, b) => b.persons - a.persons).map((s) => ({ code: s.code, name: s.name, persons: s.persons, pct: +(s.persons / x.persons * 100).toFixed(1) })) })) };
    console.log(k, out[k].share, out[k].wholly, '/', out[k].postcodes, 'people split', out[k].people_split_pct, '3+', three);
    console.log(JSON.stringify(st));
    console.log(JSON.stringify(out[k].three_way.slice(0, 6)));
}
fs.writeFileSync(path.join(B, 'numbers.json'), JSON.stringify(out, null, 1));
