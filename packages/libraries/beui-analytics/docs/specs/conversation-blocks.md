# Conversational blocks

| Experience | beUI components | What carries into the next message |
| --- | --- | --- |
| Pick a flight seat | Date Range Picker in single-date mode, Flight Seat Map, Approval Card, Card Folder | The flight and date select the cabin. An available seat determines the fee. Approval produces a demo boarding pass showing the same flight, date, seat and total. The review also offers a seat change. |
| Read books or magazines | ReadingShelf, BookReader, Bookshelf, Star Rating | Each spine opens its own text. Page, visible passage, source and rating accompany follow-up questions. Switching spines retains the reading position in that shelf. |
| Play higher or lower | Card Dealer, Button | A guess deals a random rank. The history and score carry through five guesses. Equal ranks earn zero. Replay starts a fresh hand. |
| Explore the component dictionary | Search field, Tabs, live previews | Search the pinned upstream catalog by name or purpose. Each entry links to its upstream documentation and can open a working example in chat. |
| Investigate acquisition | Dashboard, Metric, charts, DataTable, FilterBar | A follow-up can query the filtered data or edit the current dashboard. |

The demo has 205 upstream dictionary entries and one additional approval-card variant. Gallery samples use upstream example data. The activity blocks use local sample flights, original magazine excerpts and a server-drawn card game. Flight selection saves a pass only in the current conversation. Refreshing clears the conversation. The analytics dashboard keeps its existing per-tab storage.

The conversation library registers Conversation, Activity and ComponentExamples. A host supplies the preview catalog and handles each choice. Completed earlier cards show their state while the current card accepts input. Tool results carry validated state back to the browser. Button selections advance directly. Free-form turns use Claude, which can answer in text, search the dictionary, open previews, start an activity or use its tools to advance a choice.

## Timeline in Chat

Use `Timeline(title, events)` inside `Conversation` for dated milestones. Each event has a stable ID, ISO calendar date, short title, one-sentence detail, and optional label. Multiple milestones may share a date. On revision, return the complete sequence with the original IDs for retained events. Use an undated Brief or ask for dates when the chronology is unknown.

The `render_timeline` tool validates the same exported `timelineSchema` as the chat renderer. The beUI timeline supports drag, click, and arrow-key navigation. Changing the focused milestone supplies its ID, date, and details to the next chat turn. In the local demo, choose **Plan a launch timeline**, select **Pilot**, then ask “Move only the selected milestone two days later.”


## Reading material in chat

Use `ReadingShelf(title, books)` for a collection and `BookReader(book)` to open one title directly. Catalog records come from the English-language entries in Project Gutenberg’s machine-readable catalog. The host loads one page of the selected plain-text edition at a time. The source edition link remains available if the mirror lacks that format. User-supplied and newly authored books carry their own ordered sections and work without a catalog connection.

When embedding the kit, supply `ReadingHost.loadPage(catalogId, page, signal)` to return a heading, text and total page count. `onPosition` receives the selected work, visible passage, page and optional rating for follow-up messages. Bookmarks and ratings in the demo last for the mounted shelf.
