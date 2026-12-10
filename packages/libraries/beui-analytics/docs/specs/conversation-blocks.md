# Conversational blocks

| Experience | beUI components | What carries into the next message |
| --- | --- | --- |
| Pick a flight seat | Date Range Picker in single-date mode, Flight Seat Map, Approval Card, Card Folder | The flight and date select the cabin. An available seat determines the fee. Approval produces a demo boarding pass showing the same flight, date, seat and total. The review also offers a seat change. |
| Read a magazine | Bookshelf, Card, Star Rating | Selecting a spine opens an original excerpt. Submitting the stars records an issue-specific rating in the conversation. The reader can then return to the shelf. |
| Play higher or lower | Card Dealer, Button | A guess deals a random rank. The history and score carry through five guesses. Equal ranks earn zero. Replay starts a fresh hand. |
| Explore the component dictionary | Search field, Tabs, live previews | Search the pinned upstream catalog by name or purpose. Each entry links to its upstream documentation and can open a working example in chat. |
| Investigate acquisition | Dashboard, Metric, charts, DataTable, FilterBar | A follow-up can query the filtered data or edit the current dashboard. |

The demo has 205 upstream dictionary entries and one additional approval-card variant. Gallery samples use upstream example data. The activity blocks use local sample flights, original magazine excerpts and a server-drawn card game. Flight selection saves a pass only in the current conversation. Refreshing clears the conversation. The analytics dashboard keeps its existing per-tab storage.

The conversation library registers Conversation, Activity and ComponentExamples. A host supplies the preview catalog and handles each choice. Completed earlier cards show their state while the current card accepts input. Tool results carry validated state back to the browser. Button selections advance directly. Free-form turns use Claude, which can answer in text, search the dictionary, open previews, start an activity or use its tools to advance a choice.

## Timeline in Chat

Use `Timeline(title, events)` inside `Conversation` for dated milestones. Each event has a stable ID, ISO calendar date, short title, one-sentence detail, and optional label. Multiple milestones may share a date. On revision, return the complete sequence with the original IDs for retained events. Use an undated Brief or ask for dates when the chronology is unknown.

The `render_timeline` tool validates the same exported `timelineSchema` as the chat renderer. The beUI timeline supports drag, click, and arrow-key navigation. Changing the focused milestone supplies its ID, date, and details to the next chat turn. In the local demo, choose **Plan a launch timeline**, select **Pilot**, then ask “Move only the selected milestone two days later.”
