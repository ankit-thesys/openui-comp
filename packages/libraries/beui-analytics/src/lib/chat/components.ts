import { AmountControl } from "../AmountControl";
import { ChoicePicker } from "../ChoicePicker";
import { CodeSnippet } from "../CodeSnippet";
import { ColorChoice } from "../ColorChoice";
import { CopyText } from "../CopyText";
import { DateWindow } from "../DateWindow";
import { DetailsPanel } from "../DetailsPanel";
import { DocumentFolder } from "../DocumentFolder";
import { FeedbackActions } from "../FeedbackActions";
import { FileChanges } from "../FileChanges";
import { FollowUp } from "../FollowUp";
import { GameRound } from "../GameRound";
import { Glossary } from "../Glossary";
import { ImageComparison } from "../ImageComparison";
import { ImageGallery } from "../ImageGallery";
import { LinkCard } from "../LinkCard";
import { NextStepsMenu } from "../NextStepsMenu";
import { Notice } from "../Notice";
import { PreferenceToggle } from "../PreferenceToggle";
import { QuickPoll } from "../QuickPoll";
import { RankedList } from "../RankedList";
import { ReviewQuestions } from "../ReviewQuestions";
import { SavedDashboards } from "../SavedDashboards";
import { ShortlistDeck } from "../ShortlistDeck";
import { SoundPalette } from "../SoundPalette";
import { SourceList } from "../SourceList";
import { TabbedNotes } from "../TabbedNotes";
import { TaskProgress } from "../TaskProgress";
import { UpdateStack } from "../UpdateStack";
import { WeeklyHours } from "../WeeklyHours";
export const chatBlocks = [
  NextStepsMenu,
  FollowUp,
  SavedDashboards,
  GameRound,
  DateWindow,
  AmountControl,
  PreferenceToggle,
  DetailsPanel,
  UpdateStack,
  DocumentFolder,
  ReviewQuestions,
  Glossary,
  ColorChoice,
  CopyText,
  FileChanges,
  RankedList,
  FeedbackActions,
  Notice,
  TaskProgress,
  ShortlistDeck,
  WeeklyHours,
  ChoicePicker,
  SourceList,
  ImageGallery,
  ImageComparison,
  CodeSnippet,
  TabbedNotes,
  LinkCard,
  SoundPalette,
  QuickPoll,
] as const;
