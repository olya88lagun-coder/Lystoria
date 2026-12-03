# Live AI verification and scene grounding — 2026-12-03

The existing Listoria deployment was updated from commit 849ab2da. Its audience was changed from Public to Private with explicit owner approval. The platform confirmed "Only you, when signed in" and "Echo Reading is now private".

A live companion request then reached Yandex AI and received a response, resolving the prior unauthorized/missing_header behavior. The first explain request after an idle session returned sign_in_required; reloading the page renewed access and a repeated request reached Yandex AI.

The live explain response incorrectly described drawing no.1 as a boa swallowing both an elephant and a hat. Investigation found the chapter-one model context had only a short guide and no prepared scene explanation. Added a chapter-one confusion node separating the actual drawing (boa with elephant) from the adults' interpretation (hat), plus the childhood recollection and explanatory drawing no.2. Later chapter content remains excluded by the existing bookmark filter. Explain temperature is reduced from 0.6 to 0.2; companion remains 0.6.

A regression failed before the fix because these facts were absent from the outbound model prompt. It now verifies the actual provider request includes the scene facts, excludes the later fox/taming explanation and uses the lower explain temperature.

Validation: npm test (34 files, 142 tests); npx tsc --noEmit; npx next build. All passed. Live retest follows deployment; tests with a mocked provider do not prove model accuracy.
