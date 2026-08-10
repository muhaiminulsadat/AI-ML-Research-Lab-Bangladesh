import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IQuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface IQuestionBank extends Document {
  _id: mongoose.Types.ObjectId;
  stem: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE';
  options: IQuestionOption[];
  topic: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  defaultMarks: number;
  negativePenalty: number;
  imageUrl?: string;
  explanation?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionOptionSchema = new Schema<IQuestionOption>(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
    isCorrect: { type: Boolean, required: true, default: false },
  },
  { _id: false }
);

const QuestionBankSchema = new Schema<IQuestionBank>(
  {
    stem: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE'],
      required: true,
      default: 'SINGLE_CHOICE',
    },
    options: { type: [QuestionOptionSchema], required: true },
    topic: { type: String, required: true, index: true },
    difficulty: {
      type: String,
      enum: ['EASY', 'MEDIUM', 'HARD'],
      required: true,
      default: 'MEDIUM',
    },
    defaultMarks: { type: Number, required: true, default: 2.0 },
    negativePenalty: { type: Number, required: true, default: 0.0 },
    imageUrl: { type: String },
    explanation: { type: String },
  },
  { timestamps: true }
);

export const QuestionBank: Model<IQuestionBank> =
  mongoose.models.QuestionBank || mongoose.model<IQuestionBank>('QuestionBank', QuestionBankSchema);
