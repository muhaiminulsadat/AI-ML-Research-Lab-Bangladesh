import mongoose, { Schema, Document, Model } from 'mongoose';

export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED' | 'DISQUALIFIED';

export interface IParticipantInfo {
  name: string;
  email: string;
  institution?: string;
  sessionId: string;
}

export interface IQuizAttempt extends Document {
  _id: mongoose.Types.ObjectId;
  quizId: mongoose.Types.ObjectId;
  participant: IParticipantInfo;
  startedAt: Date;
  expiresAt: Date;
  submittedAt?: Date;
  status: AttemptStatus;
  questionOrder: mongoose.Types.ObjectId[];
  optionOrder: Record<string, string[]>;
  score: number;
  negativeDeductions: number;
  rank?: number;
  createdAt: Date;
  updatedAt: Date;
}

const ParticipantSchema = new Schema<IParticipantInfo>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    institution: { type: String, default: '' },
    sessionId: { type: String, required: true },
  },
  { _id: false }
);

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    quizId: { type: Schema.Types.ObjectId, ref: 'WorkshopQuiz', required: true, index: true },
    participant: { type: ParticipantSchema, required: true },
    startedAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, required: true },
    submittedAt: { type: Date },
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'SUBMITTED', 'EXPIRED', 'DISQUALIFIED'],
      default: 'IN_PROGRESS',
      index: true,
    },
    questionOrder: [{ type: Schema.Types.ObjectId, ref: 'QuestionBank' }],
    optionOrder: { type: Schema.Types.Mixed, default: {} },
    score: { type: Number, default: 0 },
    negativeDeductions: { type: Number, default: 0 },
    rank: { type: Number },
  },
  { timestamps: true }
);

export const QuizAttempt: Model<IQuizAttempt> =
  mongoose.models.QuizAttempt || mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);
