# From gallery previews to working beUI components

This review covers the 40 entries marked **Gallery preview** at 463ba9a13. The [generated inventory](component-audit.md) records the current mapping for every installed entry. Fourteen entries now render through OpenUI blocks, four respond to app events and 22 remain in the component gallery.

## Try the flows

Open [Chat with a photo prompt](http://127.0.0.1:4389/?page=Chat&example=carousel) and send it. Thesys development image search can combine two views of the same subject. The agent can choose the returned set or select individual results. For another example, ask “Show a sunrise photo carousel of the ghats in Varanasi. Offer a list of nearby stops to explore next.” Each source opens separately. A single available image has no previous or next controls.

Chat and Travel share the conversation library. **Try example** in Components drafts an editable prompt for the controls below. The dashboard kit also includes CostPlanner, TaskChecklist and StatusSummary.

| Registry control | Block | What to try |
|---|---|---|
| add-to-cart | CostPlanner | Choose **Plan a visit budget**. Add an audio guide to two INR 150 tickets at INR 60 per guide. The total becomes INR 360. |
| lock-toggle | CostPlanner | Lock the two tickets. The quantity stays fixed when you clear the other items. |
| delete-button | CostPlanner | Confirm clearing unlocked quantities. This only changes the local estimate. |
| text-morph | CostPlanner | Change a quantity to see the total move. **Use estimate** drafts the itemized figures for the next turn. |
| swipeable-list | TaskChecklist | Choose **Swipe through packing**. Swipe left or use the keyboard actions to complete and reopen tasks. |
| click-burst | TaskChecklist | Tick an incomplete item with motion enabled. Unchecking skips the burst. |
| notification-bell | UpdateStack | Choose **Review travel alerts**. Mark the local inbox as read. |
| animated-toast-stack | UpdateStack | Expand the inbox, dismiss a notice and restore it. The source data stays unchanged. |
| marquee | StatusSummary | Choose **View status ticker**. With reduced motion enabled, the list opens first. |
| action-swap | StatusSummary | Switch between the ticker and full details. |
| bounce-sidebar | TabbedNotes | In Travel, choose **Field trip chapters**. Switch between arrival, lunch and departure. |
| dock | TabbedNotes | In Travel, choose **Three-day guide**. Select a day by number to see that day's walk. |
| shared-layout-bg | NextStepsMenu | Ask for a list of possible next questions as rows. Hover or focus a row, then select it to draft the question. |
| context-menu | ImageGallery | Right-click a grid photo or press Shift+F10. Start the carousel there, inspect it at full size or visit its source. |

CostPlanner works in a single currency with up to two decimal places. The estimate remains local until the reader sends a message. Chat carries changed quantities into the next turn. In Dashboard, **Use estimate** drafts a message for the current artifact. The picker never executes a purchase or a reservation.

## App controls

| Registry control | Owner and input |
|---|---|
| loading-states | Chat and Travel display the current agent phase while a request is running. |
| back-to-top | Long conversations offer a return button based on the actual message viewport. |
| refresh-button | Dashboard reloads the saved artifact list. Request errors remain visible and skip the success animation. |
| loader | The artifact view shows a loader during pending, streaming and fetch states from the SDK. |

## Kept in preview

| Registry control | Reason and suggested next step |
|---|---|
| pull-to-refresh | The current artifact picker is a select. Revisit when there is a scrollable saved dashboard list. Pulling on chat would compete with message history. |
| text-animation | Long answers already stream. Reserve reveal effects for an explicit presentation mode. |
| wave-reveal | This is a whole-screen transition. It needs a multi-screen workflow with preserved focus. |
| scroll-animation | The chat scroller owns scroll anchoring. A standalone document viewer could supply reading progress. |
| shader-background | Background treatments belong to an optional theme so generated cards keep their contrast. |
| send-button | PromptInput already owns sending and cancellation. A second send path would duplicate submission and bypass Stop. |
| message-status | Delivery and read receipts need a real messaging transport. The agent exposes run and tool states. |
| password-reveal | Passwords belong in the identity provider's secure form outside model history. |
| resend-button | Requires a verification service with a real cooldown and retry policy. |
| voice-orb | Needs microphone or audio levels from a voice session. |
| voice-note | Needs recording permission, a discard path and an audio attachment transport. |
| image-generation | Image search provides existing media. Generation would need a separate job with status, retry and output. |
| tool-approval | Requires an executor that actually suspends a pending call and enforces approval or denial. |
| ai-sidebar | A project tree requires persisted folder, move and rename operations. The current workspace has page navigation and a flat artifact list. |
| swap | Requires authoritative quotes, expiry, account connection and transaction confirmation. |
| dynamic-island | The existing agent activity panel already tracks the current run. Revisit with concurrent background jobs. |
| file-upload | Needs attachment storage, validation, access controls, cancellation and a model input contract. |
| prediction-market | The installed widget includes order entry and trading. Keep it isolated until a read-only view or explicitly simulated trade workflow exists. |
| wallet-card | Assumes addresses, connected accounts and multiple money actions. A trip estimate only needs prices and quantities. |
| otp-input | Needs a separate verification flow that keeps codes out of chat. |
| signup-form | Requires a dedicated account creation endpoint and a consent flow outside generated replies. |
| not-found | The workspace accepts a fixed set of pages. A missing artifact needs specific recovery and retry options. |

## Verification

Run pnpm test for schema, prompt and dictionary checks. With the local server running, pnpm test:chat-browser exercises rendered fixtures. The opt-in command pnpm test:live-tools variants estimate howrah uses real model requests and the development image search API. It does not write a dashboard.
