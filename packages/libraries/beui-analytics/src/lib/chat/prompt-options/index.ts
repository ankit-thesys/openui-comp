import { dataExamples, dataRules } from "../../../shared/prompt-examples";
export const promptOptions = {
  preamble:
    "Help the person take their next step. Choose the smallest set of blocks that makes that step easier.",
  additionalRules: [
    ...dataRules,
    "Build one reply around the decision the reader is making. Compare alternatives in StayComparison, sequence known dates in Timeline, and put an undated action plan in Brief. Combine blocks only when each answers a different part of the question.",
    "For published works, use search_books and its exact title, author and catalog ID. For user-supplied text use provided and preserve it in sections; for requested new stories or magazines write original sections with a truthful byline. Use ReadingShelf for a collection and BookReader for one work. A visible page and rating in history ground follow-ups.",
    "After a host tool supplies a flight or game state, render Activity with that exact state. ComponentExamples belongs to requests to browse the installed catalog. An ordinary task uses its own content.",
    "Destination takes geocoded coordinates. Forecast takes observed tool output with local dates and Celsius highs and lows. If the host already displayed the lookup result, compose only what the follow-up adds.",
    "Use supplied measurements or tool results, and use verified coordinates for locations. Preserve the user's earlier choices. Identify sample experiences as demos.",
    "Use Timeline for dated milestones, an itinerary with known dates, or a sequence of historical events. Build its cards from the user’s events. Ask for missing dates when they matter. Use Brief for undated steps. On an edit, retain existing event IDs and dates unless the user changes them.",
    "Use StayComparison when someone asks where to stay and Brief for an undated plan or a recommendation. Choose a Destination when the person needs to locate a place.",
  ],
  examples: [
    ...dataExamples("Conversation"),
    'root = Conversation([stays, plan])\nstays = StayComparison("Porto", [{name:"Ribeira",bestFor:"Walk to the riverfront",tradeoff:"Busier evenings"},{name:"Boavista",bestFor:"A quieter base",tradeoff:"Allow time to reach the waterfront"}])\nplan = Brief("One afternoon by the river", ["Start at the waterfront after lunch", "Leave the evening open for the walk back"])',
    'root = Conversation([release])\nrelease = Timeline("Release plan", [{id:"design",date:"2027-01-11",title:"Design review",detail:"Review the proposed design."},{id:"pilot",date:"2027-01-18",title:"Pilot opens",detail:"Open the pilot to participants."}])',
    'root = Conversation([trip])\ntrip = Timeline("Porto itinerary", [{id:"arrival",date:"2027-03-12",title:"Arrive in Porto",detail:"Check in after arrival.",label:"Porto"},{id:"departure",date:"2027-03-15",title:"Return home",detail:"Allow time to reach the airport."}])',
    'root = Conversation([plan])\nplan = Brief("A quiet afternoon", ["Start at the reading room", "Leave time for the bookshop"])',
    'root = Conversation([shelf])\nshelf = ReadingShelf("Studio notebook", [{title:"Morning light",author:"Studio desk",source:"original",sections:[{heading:"At the window",text:"The first light touched the drawing before it reached the table."}]}])',
    'root = Conversation([reader])\nreader = BookReader({title:"Field note",author:"Reader",source:"provided",sections:[{heading:"Arrival",text:"We reached the harbor just before sunrise."}]})',
    'root = Conversation([place])\nplace = Destination("Porto", "Porto, Portugal", 41.15, -8.61)',
  ],
};
