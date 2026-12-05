# How many postcodes cross a seat line

A postcode is a handy key for a spreadsheet and a poor one for an electorate. We laid the 2,657 postal areas over the federal seats drawn in 2024 and the state seats in force in 2025, using the 2021 ABS mesh blocks and Census counts, and asked how many lie wholly within one seat, and how many people live in the ones that do not. Drawn in [Plotlay](https://www.getplotlay.com). **Live version, with the video:** [getplotlay.com/showcase/postcodes-across-seats](https://www.getplotlay.com/showcase/postcodes-across-seats/)

![Map of Sydney’s federal electorates (2024 boundaries) cut into pieces by postcode, each piece shaded by how much of its postcode lies in that seat: most pieces dark blue, the whole postcode in one seat, with paler pieces scattered through the west and south where postcodes are split, and postcode outlines in orange over the top. Titled 70.4% of NSW postcodes lie in one federal seat.](visuals/sydney_16x9.jpg)

78.2% of Australia’s postcodes lie wholly within one federal electorate, but 41.2% of people live in a postcode that more than one federal seat shares. Sydney and Melbourne cut by postcode, the shares by state, and one postcode split three ways.

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=postcodes-across-seats&as=client)

| Figure | What |
|---|---|
| 78.2% | of postcodes wholly within one federal seat (2,079 of 2,657, 2024 boundaries) |
| 65.0% | wholly within one state seat (1,728, state boundaries in force in 2025) |
| 41.2% | of people live in a postcode split between federal seats; 62.5% between state seats |
| 90.4% to 70.4% | postcodes in one federal seat, Western Australia against New South Wales |
| 83 | postcodes in three or more federal seats; 220 in three or more state seats |

## What's here

| File | What |
|---|---|
| [`data/au-ced-2024__au-asgs3-poa.csv`](data/au-ced-2024__au-asgs3-poa.csv) | Federal seats (2024) against postcodes: each pair with km² and shares by area and by 2021 Census people |
| [`data/au-sed-2025__au-asgs3-poa.csv`](data/au-sed-2025__au-asgs3-poa.csv) | State seats (2025) against postcodes, the same |
| [`data/au-asgs3-poa__au-ced-2024.csv`](data/au-asgs3-poa__au-ced-2024.csv) | Each postcode with the federal seats its mesh blocks fall in |
| [`data/au-asgs3-poa__au-sed-2025.csv`](data/au-asgs3-poa__au-sed-2025.csv) | Each postcode with the state seats its mesh blocks fall in |
| [`data/numbers.json`](data/numbers.json) | The figures quoted on the page: shares by state, people in split postcodes, the most split postcodes |
| [`scripts/02_numbers.mjs`](scripts/02_numbers.mjs) | How many postcodes cross a seat line: the share of postal areas wholly within one federal electorate (2024 boundaries) and one state electorate (2025 boundaries), nationally and by state, from the 2021 ABS mesh block evidence Plotlay's alignment uses (src/core/align.js: buildLookup, whollyShare; a postcode across a state border counts once in each state). |
| [`scripts/03_project.mjs`](scripts/03_project.mjs) | The example project (templates/postcodes-across-seats): Sydney's and Melbourne's federal seats (2024 boundaries) from Use boundaries, compared with their postcodes by Plotlay's connector (compare_boundaries, with_level poa: the overlap pieces shaded by how much of each postcode lies in each seat, the postcodes drawn as outlines on top, the table of shares by people from the precomputed pair), Sydney's state seats the same way, and the charts of how many postcodes lie wholly within one seat, nationally and by state (scripts/02_numbers.mjs, from the 2021 ABS mesh blocks). |
| [`common/`](common) | The harness that runs Plotlay’s connector tools in Node against a Plotlay checkout, the chart renderer, and the population-weighted overlaps |
| [`visuals/`](visuals) | The charts and maps (JPEG, wide ones also SVG) and the video |

The CSVs load as they are into Power BI or pandas. The scripts run against a checkout of Plotlay (they use its engine and connector code) and the public boundary and data files it reads.

## Method

- **Seats cut by postcode.** Each federal electorate is cut into pieces where postcodes cross it. A piece is shaded by how much of its postcode’s people live in that seat: dark blue when the whole postcode is in the seat, paler as the postcode is shared, with the postcodes drawn as outlines on top.
- **Wholly within.** A postcode counts as wholly within a seat when every 2021 mesh block with people in it lies in that seat. A postcode across a state border counts once in each state.
- **People in split postcodes.** The 2021 Census people of every postcode that more than one seat shares, as a share of all people.

## Read it carefully

- Postcodes here are ABS postal areas (ASGS Edition 3, 2021), built from mesh blocks to approximate Australia Post’s delivery areas; PO box postcodes have no area.
- People are 2021 Census counts by mesh block, placed on the 2024 federal and 2025 state boundaries; populations have grown since, most in the growth areas where postcodes are largest.
- A postcode with a handful of people across the line still counts as split; the people share shows how much that matters.

## Credits

Boundaries: Australian Bureau of Statistics, ASGS Edition 3 Postal Areas and Mesh Blocks (2021), Commonwealth Electoral Divisions (2024) and State Electoral Divisions (2025), CC BY 4.0; simplified and converted by Plotlay. People: ABS 2021 Census of Population and Housing, counts by mesh block and SA1, CC BY 4.0. Overlaps computed by Plotlay. Map: Plotlay’s Quiet base map, © OpenStreetMap contributors (ODbL), tiles Protomaps.
