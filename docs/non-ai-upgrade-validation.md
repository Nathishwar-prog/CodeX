# Non-AI workspace upgrades

## Phase 1

Implemented starter templates, landing-page use cases, capability badges and footer,
room-ID copying and connection state, editor quick start, participant navigation,
host spotlight, follow banner, share expiry/role guidance, and room ZIP export.

Validation: production build, client/server TypeScript, Ultracite, 9 server suites
(66 tests), and desktop/mobile starter plus archive-content checks passed.

## Phase 2 (validation in progress)

Chat and selection references use the room Yjs document. Viewers can read them;
the existing server read-only gate rejects all viewer Yjs updates, including
chat and shared run inputs. Explorer accepts safe relative paths and displays
virtual folders. Repository folder imports are limited to 200 entries and 2 MB.
Repository saves require reviewing the proposed content before committing.

Preview console messages are accepted only from the preview iframe, limited to
200 messages and 4,000 characters each. The iframe retains its scripts-only
sandbox. Program inputs are shared per file. Ctrl/Cmd+Enter runs code; Insert
Line Below remains available from the menu.

No AI/LLM functionality was introduced.
