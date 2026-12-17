# Non-AI workspace upgrades

## Phase 1

Implemented starter templates, landing-page use cases, capability badges and footer,
room-ID copying and connection state, editor quick start, participant navigation,
host spotlight, follow banner, share expiry/role guidance, and room ZIP export.

Validation: production build, client/server TypeScript, Ultracite, 9 server suites
(66 tests), and desktop/mobile starter plus archive-content checks passed.

## Phase 2

Chat and selection references use the room Yjs document. Viewers can read them;
the existing server read-only gate rejects all viewer Yjs updates, including
chat and shared run inputs. Explorer accepts safe relative paths and displays
virtual folders. Repository folder imports are limited to 200 entries and 2 MB.
Repository saves require reviewing the proposed content before committing.

Preview console messages are accepted only from the preview iframe, limited to
200 messages and 4,000 characters each. The iframe retains its scripts-only
sandbox. Program inputs are shared per file. Ctrl/Cmd+Enter runs code; Insert
Line Below remains available from the menu.

Validation: production build, client/server TypeScript and Ultracite passed.
All 36 desktop/mobile browser checks passed, covering all four Git providers,
folder imports, commit review, chat references, run inputs, preview console,
and room ZIP archives. All 66 server tests passed, including viewer mutation
rejection for the new shared data.

## Phase 3

Adds Monaco comments with replies/resolution, a host-controlled timer, optional
locked-room join requests, a shared Excalidraw whiteboard, named file checkpoints
with compare/restore, and a split editor using the same collaborative models.
Timer and admission state live in Durable Object storage and are changed only
through host-authorized messages. Viewer Yjs writes are rejected by the server.

Validation: production build, client/server TypeScript and Ultracite passed.
All 72 server tests passed across 10 suites. The combined browser run passed 40
of 42 scenarios and exposed an approved-guest navigation bug: a full page reload
cleared the in-memory username. Admission now uses Next.js client navigation.
After rebuilding, all 6 Phase 3 desktop/mobile browser tests passed, including
both formerly failing admission scenarios. The other 36 scenarios passed in
the combined run. Git-provider tests use mocked provider APIs, not live accounts.

Scope and limits: checkpoints retain up to 20 named file snapshots; comments
use explicit file/line ranges rather than edit-tracking relative anchors. The
whiteboard synchronizes vector elements; image uploads are disabled because
there is no shared binary asset channel. Automated browser coverage uses desktop
and mobile Chromium, not every browser or tablet size.

No AI/LLM functionality was introduced.
