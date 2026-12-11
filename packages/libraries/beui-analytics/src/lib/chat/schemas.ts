import { ActivitySchema } from "../Activity/schema";
import { AmountControlSchema } from "../AmountControl/schema";
import { BookReaderSchema } from "../BookReader/schema";
import { BriefSchema } from "../Brief/schema";
import { ChoicePickerSchema } from "../ChoicePicker/schema";
import { CodeSnippetSchema } from "../CodeSnippet/schema";
import { ColorChoiceSchema } from "../ColorChoice/schema";
import { ComponentExamplesSchema } from "../ComponentExamples/schema";
import { CopyTextSchema } from "../CopyText/schema";
import { DateWindowSchema } from "../DateWindow/schema";
import { DestinationSchema } from "../Destination/schema";
import { DetailsPanelSchema } from "../DetailsPanel/schema";
import { DocumentFolderSchema } from "../DocumentFolder/schema";
import { FeedbackActionsSchema } from "../FeedbackActions/schema";
import { FileChangesSchema } from "../FileChanges/schema";
import { FollowUpSchema } from "../FollowUp/schema";
import { ForecastSchema } from "../Forecast/schema";
import { GameRoundSchema } from "../GameRound/schema";
import { GlossarySchema } from "../Glossary/schema";
import { ImageComparisonSchema } from "../ImageComparison/schema";
import { ImageGallerySchema } from "../ImageGallery/schema";
import { LinkCardSchema } from "../LinkCard/schema";
import { NextStepsMenuSchema } from "../NextStepsMenu/schema";
import { NoticeSchema } from "../Notice/schema";
import { PreferenceToggleSchema } from "../PreferenceToggle/schema";
import { QuickPollSchema } from "../QuickPoll/schema";
import { RankedListSchema } from "../RankedList/schema";
import { ReadingShelfSchema } from "../ReadingShelf/schema";
import { ReviewQuestionsSchema } from "../ReviewQuestions/schema";
import { SavedDashboardsSchema } from "../SavedDashboards/schema";
import { ShortlistDeckSchema } from "../ShortlistDeck/schema";
import { SoundPaletteSchema } from "../SoundPalette/schema";
import { SourceListSchema } from "../SourceList/schema";
import { StayComparisonSchema } from "../StayComparison/schema";
import { TabbedNotesSchema } from "../TabbedNotes/schema";
import { TaskProgressSchema } from "../TaskProgress/schema";
import { TimelineSchema } from "../Timeline/schema";
import { UpdateStackSchema } from "../UpdateStack/schema";
import { WeeklyHoursSchema } from "../WeeklyHours/schema";
export const chatSchemas = {
  NextStepsMenu: NextStepsMenuSchema,
  FollowUp: FollowUpSchema,
  ReadingShelf: ReadingShelfSchema,
  BookReader: BookReaderSchema,
  Timeline: TimelineSchema,
  StayComparison: StayComparisonSchema,
  Forecast: ForecastSchema,
  Destination: DestinationSchema,
  ComponentExamples: ComponentExamplesSchema,
  Brief: BriefSchema,
  Activity: ActivitySchema,
  SavedDashboards: SavedDashboardsSchema,
  GameRound: GameRoundSchema,
  DateWindow: DateWindowSchema,
  AmountControl: AmountControlSchema,
  PreferenceToggle: PreferenceToggleSchema,
  DetailsPanel: DetailsPanelSchema,
  UpdateStack: UpdateStackSchema,
  DocumentFolder: DocumentFolderSchema,
  ReviewQuestions: ReviewQuestionsSchema,
  Glossary: GlossarySchema,
  ColorChoice: ColorChoiceSchema,
  CopyText: CopyTextSchema,
  FileChanges: FileChangesSchema,
  RankedList: RankedListSchema,
  FeedbackActions: FeedbackActionsSchema,
  Notice: NoticeSchema,
  TaskProgress: TaskProgressSchema,
  ShortlistDeck: ShortlistDeckSchema,
  WeeklyHours: WeeklyHoursSchema,
  ChoicePicker: ChoicePickerSchema,
  SourceList: SourceListSchema,
  ImageGallery: ImageGallerySchema,
  ImageComparison: ImageComparisonSchema,
  CodeSnippet: CodeSnippetSchema,
  TabbedNotes: TabbedNotesSchema,
  LinkCard: LinkCardSchema,
  SoundPalette: SoundPaletteSchema,
  QuickPoll: QuickPollSchema,
};
