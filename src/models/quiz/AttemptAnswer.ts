import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAttemptAnswer extends Document {
  _id: mongoose.Types.ObjectId;
  attemptId: mongoose.Types.ObjectId;
  questionId: mongoose.Types.ObjectId;
  selectedOptionIds: string[];
  isFlagged: boolean;
  isCorrect?: boolean;
  marksAwarded?: number;
  savedLocallyAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AttemptAnswerSchema = new Schema<IAttemptAnswer>(
  {
    attemptId: { type: Schema.Types.ObjectId, ref: 'QuizAttempt', required: true, index: true },
    questionId: { type: Schema.Types.ObjectId, ref: 'QuestionBank', required: true, index: true },
    selectedOptionIds: { type: [String], default: [] },
    isFlagged: { type: Boolean, default: false },
    isCorrect: { type: Boolean },
    marksAwarded: { type: Number, default: 0 },
    savedLocallyAt: { type: Date },
  },
  { timestamps: true }
);

AttemptAnswerSchema.index({ attemptId: 1, questionId: 1 }, { unique: true });

export const AttemptAnswer: Model<IAttemptAnswer> =
  mongoose.models.AttemptAnswer || mongoose.model<IAttemptAnswer>('AttemptAnswer', AttemptAnswerSchema);
