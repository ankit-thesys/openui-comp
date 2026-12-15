# Review of the 70 gallery-only entries

Baseline: local fork commit `feedf9a95`. Each item below was gallery-only at that revision. The current integration column identifies the registered block or the host operation. The [component audit](component-audit.md) tracks current coverage for the whole registry.

## Agent messages

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| ai-sidebar | Gallery only | Thread selection and application routes belong to the workspace. |
| context-meter | Chat and dashboard · ContextUsage | Display an actual model context budget and token usage breakdown. Use measured counts supplied by the person or a tool. |
| loading-states | Gallery only | Progress should be driven by a pending host operation. The chat already consumes stream events. |
| message-status | Gallery only | The stream reports runs and tool events. It supplies no recipient delivery or read receipts. |
| resend-button | Gallery only | Sending another code needs a verification session and resend operation. |
| send-button | Gallery only | The chat composer already owns message submission and request cancellation. |
| tool-approval | Gallery only | Approval must suspend and resume an actual pending tool execution. A rendered approval alone would have no effect. |
| tool-result | Tool event in chat | Render actual backend summaries with their recorded success or error state. |
| voice-note | Gallery only | Recording and attaching audio needs a recorder and attachment transport. |
| voice-orb | Gallery only | A truthful listening indicator needs an active microphone and audio session. |

## Choices and filters

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| add-to-cart | Gallery only | There is no cart, inventory reservation or order state in these libraries. |
| expandable-control | Chat · NextStepsMenu | Reveal a follow-up chip and draft its question in the composer. |
| lock-toggle | Gallery only | A layout lock must be enforced by the dashboard editor and persisted across edits. |
| otp-input | Gallery only | One-time codes belong to an active identity verification flow. |
| password-reveal | Gallery only | Credential entry belongs to the authentication form. |
| signup-form | Gallery only | Account creation needs an identity service and a real submission outcome. |
| swap | Gallery only | A test exchange would need an explicit sandbox ledger, a quote and trade execution. |
| wallet-card | Gallery only | The wallet exposes funding and transfer actions. The app has no connected wallet or balances. |

## Games and guided activities

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| knockout-bracket | Chat and dashboard · TournamentBracket | Display a supplied single-elimination draw or results. Preserve team names, pairings and known scores; missing scores denote unplayed matches. |
| prediction-market | Gallery only | The control executes simulated orders. There is no trading account or order history in the demo. |

## Reading and documents

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| download-button | Chat and dashboard · FileBrowser | Browse the supplied folders and file contents. Select a file to read it or download its exact text locally. |
| file-tree | Chat and dashboard · FileBrowser | Browse the supplied folders and file contents. Select a file to read it or download its exact text locally. |
| file-upload | Gallery only | Reading supplied file text works in FileBrowser. Uploading needs a destination, progress and an attachment identifier. |

## Sound

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| mute-toggle | Chat · SoundPalette | Mute or enable the actual sound palette. |

## Sources and media

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| image-generation | Gallery only | The current image tool searches existing images. Generation needs a separate provider and job status. |
| infinite-masonry | Chat and dashboard · MediaBoard | Arrange supplied images in a masonry gallery with their aspect ratios, captions and optional credits. Use for a visual board or contact sheet. |
| share-button | Chat · LinkCard | Copy the supplied link via the browser clipboard. |

## Tasks and feedback

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| adaptive-stepper | Chat · AmountControl | Adjust a discrete supplied quantity with its min, max, increment and units. |
| animated-badge | Chat and dashboard · StatusSummary | Show the reported condition of named services or work items. Color and icon reflect each supplied status; preserve the person's wording. |
| animated-toast-stack | Gallery only | Toasts should be emitted when host operations complete. Chat already displays the actual tool result. |
| delete-button | Gallery only | Deleting requires a host-owned resource, an authorized operation and a result. |
| feedback-widget | Chat · FeedbackActions | Attach a written comment to the named item for the next turn. |
| notification-bell | Gallery only | An unread badge needs an actual notification inbox and read state. |
| pull-to-refresh | Gallery only | Refreshing requires a query to replay. The static reading and image blocks hold the supplied snapshot. |
| refresh-button | Gallery only | Refreshing a saved query requires a host query identity. A supplied-data card cannot refetch its source. |
| status-icon | Chat and dashboard · StatusSummary | Show the reported condition of named services or work items. Color and icon reflect each supplied status; preserve the person's wording. |
| swipeable-list | Gallery only | Archiving needs a collection with item identity, mutation and undo. ShortlistDeck already handles transient accept/pass decisions. |

## Visual effects

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| action-swap | Gallery only | Confirmation animations need a concrete action lifecycle. The copy and download controls already own theirs. |
| aspect-ratio | Chat and dashboard · MediaBoard | Arrange supplied images in a masonry gallery with their aspect ratios, captions and optional credits. Use for a visual board or contact sheet. |
| avatar-group | Chat and dashboard · TeamRoster | Show the supplied people, their initials or provided avatars, and their roles. Use for a project team, guest list, or shift roster. |
| click-burst | Gallery only | A decorative tap effect has no content contract of its own. |
| confetti | Chat · GameRound | An optional Plinko accent fires when the ball lands, honoring reduced motion. |
| cylinder-carousel | Gallery only | The rotating cover browser duplicates the existing shelf and gallery. It has no distinct reading action in this pass. |
| dynamic-island | Gallery only | An ongoing cross-page activity needs a persistent host lifecycle. |
| loader | Gallery only | Loading belongs to the component that owns a pending request. |
| marquee | Gallery only | A moving event ticker needs a continuous feed. Timeline already displays the supplied events in reading order. |
| scroll-animation | Gallery only | A story reveal needs a scroll container with stable sections, which differs between chat and artifacts. |
| shader-background | Gallery only | A page background belongs to the workspace theme. |
| shared-layout-bg | Gallery only | This is a highlight that moves between controls. It has no independent data or reader action. |
| text-animation | Gallery only | Decorative title timing belongs to the presenting block. |
| text-morph | Gallery only | Status transitions need the previous and next value of the same operation. |
| tilt-card | Chat and dashboard · MediaBoard | Optional pointer tilt on an individual photo in a supplied image board. |
| wave-reveal | Gallery only | A cover transition needs a cover and its opening lifecycle. |

## Workspace and navigation

| beUI entry | Current integration | Use or reason for keeping the preview |
|---|---|---|
| back-to-top | Gallery only | Scrolling to the top requires ownership of the chat or dictionary scroll container. |
| bloom-menu | Chat · NextStepsMenu | Offer multiple next steps. Choosing an option drafts its follow-up question in chat for review. |
| bounce-sidebar | Gallery only | Workspace-level navigation needs the app’s real routes and active page. |
| breadcrumb | Chat and dashboard · PathLinks | Show a known hierarchy as breadcrumbs, with links to provided parent locations. |
| command-palette | Chat · NextStepsMenu | Search the supplied follow-up questions and draft the chosen question. |
| context-menu | Gallery only | The current chat actions are exposed through visible buttons and menus. A contextual menu needs a specific selectable target and its commands. |
| dock | Gallery only | A persistent editing dock needs a host-owned selection and commands. |
| dropdown-menu | Chat · NextStepsMenu | Offer multiple next steps. Choosing an option drafts its follow-up question in chat for review. |
| expandable-action-bar | Chat · NextStepsMenu | Offer multiple next steps. Choosing an option drafts its follow-up question in chat for review. |
| expandable-tabs | Chat · TabbedNotes | Open supplied note bodies using compact tab controls. |
| expanding-arrow-button | Chat · FollowUp | Offer a next question as an editable draft. Pressing the button places it in the composer for the reader to review. |
| morphing-search | Chat and dashboard · RecordBrowser | Browse and search supplied records, jump to a matching record and page through the details. Use for a directory, list of venues or issue index. |
| morphing-tabs | Chat · TabbedNotes | Navigate and reorder the supplied notes. |
| not-found | Gallery only | Missing-resource recovery belongs to the router or the artifact loader. |
| overflow-actions | Chat · NextStepsMenu | Offer multiple next steps. Choosing an option drafts its follow-up question in chat for review. |
| pagination | Chat and dashboard · RecordBrowser | Browse and search supplied records, jump to a matching record and page through the details. Use for a directory, list of venues or issue index. |
| preview-rail | Chat · TabbedNotes | Browse supplied labeled note bodies through a horizontal rail. |


## Verification in the local development demo

Of the original 70, 28 now render through registered blocks, one displays actual tool events, and 41 retain their gallery previews. The kits contain 69 chat schemas and 33 dashboard schemas. No additional hosted service was needed for the local actions or pure functions.

- Live Claude requests exercised 17 component-selection cases through the browser. Inputs included filenames and contents, a tournament draw, an annotated roster, supplied image URLs, a measured token budget, and a percentage with a warning accent. The image test served fixture image bytes for the two supplied URLs. The live regression command is `pnpm test:live-promotions`.
- Deterministic browser tests mounted all 68 non-root chat examples and all 206 beUI previews. They also mounted all eight new shared blocks inside the dashboard renderer, checked the bytes of a downloaded file, submitted a comment, and exercised an editable draft and a calculated metric. Run `pnpm test:chat-browser` with the demo server running.
- A separate Thesys development artifact displayed the supplied shift roster, pier statuses and a 75% completion metric from 9 of 12 checks. [Open the saved handoff dashboard](http://127.0.0.1:4389/?page=Dashboard&artifact=art_zFYpmsmA8GWjWMhhgWpra).
