export type QuestionItem = {
  type?: string;
  question?: string;
  options?: string[];
  correct_answer?: string;
  question_with_blank?: string;
  answer?: string;
  statement?: string;
  is_true?: boolean;
  explanation?: string;
};

export type GeneratedContent = QuestionItem[];

export interface VaultRecord {
  id: string | number;
  timestamp?: string;
  created_at?: string;
  status: "completed" | "processing" | "failed" | string;
  total_questions?: number;
  pdf_name?: string;
  filters?: {
    medium: string;
    stream_selection: string;
    student_class: string;
    subject_name: string;
    sub_subject: string;
    unit_name: string;
    chapter_name: string;
    topic: string;
    sub_topic: string;
    difficulty_tag: string;
  };
  questions?: Array<{
    type: string;
    question: string;
    options: string[];
    correct_answer: string;
    explanation: string;
  }>;
  data?: string | any;
  medium?: string;
  stream_selection?: string;
  student_class?: string;
  subject_name?: string;
  sub_subject?: string;
  unit_name?: string;
  chapter_name?: string;
  topic?: string;
  sub_topic?: string;
  difficulty_tag?: string;
}

export const mockGeneratedContent: GeneratedContent = [
  {
    type: "mcq",
    question: "What is the primary function of mitochondria?",
    options: ["Protein synthesis", "Cell division", "Energy production", "Waste removal"],
    correct_answer: "Energy production"
  },
  {
    type: "mcq",
    question: "Which of the following is a noble gas?",
    options: ["Oxygen", "Nitrogen", "Helium", "Hydrogen"],
    correct_answer: "Helium"
  },
  {
    type: "fib",
    question_with_blank: "The powerhouse of the cell is the ________.",
    answer: "mitochondria"
  },
  {
    type: "tf",
    statement: "Water boils at 100 degrees Celsius at standard atmospheric pressure.",
    is_true: true
  }
];
