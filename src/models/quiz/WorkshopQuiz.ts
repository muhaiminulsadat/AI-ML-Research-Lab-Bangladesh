import mongoose, { Schema, Document, Model } from 'mongoose';

export type QuizState = 'DRAFT' | 'PUBLISHED' | 'OPEN' | 'CLOSED' | 'ARCHIVED';
export type MultiSelectScoring = 'ALL_OR_NOTHING' | 'PARTIAL_CREDIT';
export type FeedbackMode = 'IMMEDIATE_SCORE' | 'TOTAL_BLACKOUT';

export interface IQuizSettings {
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  requireEmail: boolean;
  requireInstitution: boolean;
  showLeaderboard: boolean;
  releaseAnswersOnClose: boolean;
  enableNegativeMarking: boolean;
  multiSelectScoring: MultiSelectScoring;
  feedbackMode: FeedbackMode;
}

export interface IWorkshopQuiz extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  code: string;
  state: QuizState;
  durationMinutes: number;
  questionIds: mongoose.Types.ObjectId[];
  totalMarks: number;
  settings: IQuizSettings;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuizSettingsSchema = new Schema<IQuizSettings>(
  {
    shuffleQuestions: { type: Boolean, default: true },
    shuffleOptions: { type: Boolean, default: true },
    requireEmail: { type: Boolean, default: true },
    requireInstitution: { type: Boolean, default: false },
    showLeaderboard: { type: Boolean, default: true },
    releaseAnswersOnClose: { type: Boolean, default: true },
    enableNegativeMarking: { type: Boolean, default: true },
    multiSelectScoring: {
      type: String,
      enum: ['ALL_OR_NOTHING', 'PARTIAL_CREDIT'],
      default: 'PARTIAL_CREDIT',
    },
    feedbackMode: {
      type: String,
      enum: ['IMMEDIATE_SCORE', 'TOTAL_BLACKOUT'],
      default: 'IMMEDIATE_SCORE',
    },
  },
  { _id: false }
);

const WorkshopQuizSchema = new Schema<IWorkshopQuiz>(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    state: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'OPEN', 'CLOSED', 'ARCHIVED'],
      default: 'DRAFT',
      index: true,
    },
    durationMinutes: { type: Number, required: true, default: 15 },
    questionIds: [{ type: Schema.Types.ObjectId, ref: 'QuestionBank' }],
    totalMarks: { type: Number, required: true, default: 0 },
    settings: { type: QuizSettingsSchema, required: true, default: () => ({}) },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const WorkshopQuiz: Model<IWorkshopQuiz> =
  mongoose.models.WorkshopQuiz || mongoose.model<IWorkshopQuiz>('WorkshopQuiz', WorkshopQuizSchema);
