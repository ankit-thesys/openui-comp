# Conversational blocks

| Experience | beUI components | What carries into the next message |
| --- | --- | --- |
| Pick a flight seat | Date Range Picker in single-date mode, Flight Seat Map, Approval Card, Card Folder | The flight and date select the cabin. An available seat determines the fee. Approval produces a demo boarding pass showing the same flight, date, seat and total. The review also offers a seat change. |
| Read books or magazines | ReadingShelf, BookReader, Bookshelf, Star Rating | Each spine opens its own text. Page, visible passage, source and rating accompany follow-up questions. Switching spines retains the reading position in that shelf. |
| Play higher or lower | Card Dealer, Button | A guess deals a random rank. The history and score carry through five guesses. Equal ranks earn zero. Replay starts a fresh hand. |
| Explore the component dictionary | Search field, Tabs, live previews | Search the pinned upstream catalog by name or purpose. Each entry links to its upstream documentation and can open a working example in chat. |
| Investigate acquisition | Dashboard, Metric, charts, DataTable, FilterBar | A follow-up can query the filtered data or edit the current dashboard. |

The demo has 205 upstream dictionary entries and one additional approval-card variant. Gallery samples use upstream example data. Practice flights use the supplied route and departure options or illustrative departures generated for the current simulation. The host validates availability, calculates seat fees and enforces review before confirmation. It also draws the cards for higher or lower. Refreshing clears the conversation. Saved dashboards live in Thesys development.

Buttons send the chosen action back through Claude with the updated state. Typed choices use the same transition checks. Claude can combine an activity, timeline or explicit preview with other blocks through compose_reply. The server binds only the references used in the program, checks activity state against the current simulation and checks preview names against the catalog lookup. Earlier activity cards remain visible but inactive.

## Timeline in Chat

Use `Timeline(title, events)` inside `Conversation` for dated milestones. Each event has a stable ID, ISO calendar date, short title, one-sentence detail, and optional label. Multiple milestones may share a date. On revision, return the complete sequence with the original IDs for retained events. Use an undated Brief or ask for dates when the chronology is unknown.

The reply validator uses the same exported `timelineSchema` as the chat renderer. The beUI timeline supports drag, click, and arrow-key navigation. Changing the focused milestone supplies its ID, date, and details to the next chat turn. In the local demo, choose **Plan a launch timeline**, select **Pilot**, then ask “Move only the selected milestone two days later.”


## Reading material in chat

Use `ReadingShelf(title, books)` for a collection and `BookReader(book)` to open one title directly. Catalog records come from the English-language entries in Project Gutenberg’s machine-readable catalog. The host loads one page of the selected plain-text edition at a time. The source edition link remains available if the mirror lacks that format. User-supplied and newly authored books carry their own ordered sections and work without a catalog connection.

When embedding the kit, supply `ReadingHost.loadPage(catalogId, page, signal)` to return a heading, text and total page count. `onPosition` receives the selected work, visible passage, page and optional rating for follow-up messages. Bookmarks and ratings in the demo last for the mounted shelf.
