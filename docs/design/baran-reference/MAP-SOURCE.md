# Afghanistan province geometry

- Source metadata: https://www.geoboundaries.org/api/current/gbOpen/AFG/ADM1/
- Publisher: geoBoundaries, William & Mary / wmgeolab.
- Boundary ID: `AFG-ADM1-12653393`; administrative level: ADM1 (Wilayat).
- Source geometry: https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09/releaseData/gbOpen/AFG/ADM1/geoBoundaries-AFG-ADM1.geojson
- Dataset metadata says 34 units, represented year 2007, source Wikimedia / geoBoundaries, and source boundary license Public Domain. The geoBoundaries distribution asks users to provide attribution. The UI links to the source.
- Retrieved: 2026-10-22. The API's build date is December 2023; this is a presentation map rather than a claim of a newly surveyed administrative dataset.

`lib/afghanistan-provinces.ts` preserves the source polygon rings and projects
longitude/latitude into a compact SVG viewBox. Horizontal distances are adjusted
by cos(34 degrees); coordinates are rounded to two decimal screen units. Source
names have Dari display labels. The source spelling `Ghanzi` is displayed as
غزنی. The raw download and generation script are retained in the local archive.

All 34 province paths can be selected by pointer, touch, a native province
selector, or the arrow keys while a map path has focus. Selecting a province
changes the fill to Novatech's mint (`--brand-primary`, `#54dcc6`) and updates the consultation panel. The map does
not claim that Novatech has an office, representative, or customer in every
province. The only office address shown is the existing Herat address.
