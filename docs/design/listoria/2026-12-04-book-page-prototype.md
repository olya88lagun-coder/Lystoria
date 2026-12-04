# Book page prototype — approved for local implementation

User requested a prototype before restructuring the actual workspace, then approved continuing with Master and Margarita. Prototype preview: http://127.0.0.1:4321/; source: outputs/book-page-preview.html; server: outputs/book-preview-server.mjs. The historical prototype remains disposable. Working implementation and verification are recorded in docs/qa/2026-12-04-master-reading-exemplar.md.

## Structure proposed
- Four main sections: О книге, Мир книги, Обсудить, Мои записи.
- Completed-chapter progress sits above all sections; inline chapter picker, no separate bookmark tab.
- World groups characters/relationships and places/events.
- Discussion includes conversation and explanation modes.
- Personal records combine notes and saved quotes. Ratings/status from the current dossier will need a place here in the final implementation; they are not implemented in the prototype.

## Personal book file
User confirmed full text for finding and saving quotes. Proposed first version: local TXT import processed in the visitor browser, no full-text upload, public download or sharing. Optional EPUB/FB2 support is a separate later step. Searching the personal text can reveal later content and must not be marketed as spoiler-filtered; curated world materials retain chapter filtering. Quote-to-chapter matching for arbitrary editions remains a design/implementation question.

Prototype supports local TXT search, demo quote selection and note creation in memory only. AI responses, real progress and durable records are not connected. Progress changes its indicator; illustrative world content stays at chapter 1, explicitly labelled. No production change or deployment in this stage.

## Risk discussion
Public full-text distribution raises independent copyright and prohibited-content questions. Browser-only local processing reduces distribution exposure; it is not a guarantee that every imported text or future feature is lawful. Server quote sync, public sharing, licensed catalog reading and full-text AI transmission need separate assessment before implementation.

Sources checked 2026-12-04: 149-FZ art.15.2 https://www.consultant.ru/document/cons_doc_LAW_61798/1f316dc4a18023edcd030bc6591c4dd8b4f841dc/ ; Ministry of Justice https://www.minjust.gov.ru/ru/extremist-materials/ ; personal use https://rospatent.gov.ru/ru/activities/case/vs_rf . No specific catalog book was checked against a restriction list.

## Original exemplar work
Implemented locally after approval: chapter-title spoiler redaction, grounded discussions through chapter 32, factual corrections and illustration backlog. Four-section workspace, local file search and notes are now working code. Production publication remains a separate step; see the QA record for verified behavior and the outstanding browser verification limitation.
