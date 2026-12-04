# Character gallery verification

- Three new 768 × 1024 JPG portraits: Berlioz, Ivan and Margarita; combined size about 273 KB. Original images preserved.
- Scoped to Master and Margarita. Existing world availability and chapter boundaries unchanged.
- Desktop browser at 1440 × 1000: four columns, approximately 263 × 351 px portraits, all ten available images loaded, no horizontal overflow.
- Mobile browser at 390 × 844: two columns, approximately 156 px cards, no horizontal overflow. Large detail portrait and relationship cards stack vertically.
- Selected Berlioz by pointer and Ivan by Enter. Detail receives focus and scrolls into view. Selected Voland through a relationship card; pressed state and detail updated.
- Detail is displayed once rather than repeated in a separate sidebar. Future characters remain silhouettes.
- Full suite: 52 files, 200 tests passed. Added regression coverage for chapter-one identities, Margarita's chapter-19 availability, revised asset files and other worlds' existing layout.
- Removed an editorial reference to Margarita's later transformation from her visible description; the targeted seven tests passed afterward.
- Final production webpack build and TypeScript validation passed after the description correction.
- Local preview only. No push, merge or production deployment.
