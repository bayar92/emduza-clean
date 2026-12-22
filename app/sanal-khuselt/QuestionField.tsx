'use client';

export type Question = {
  id: number;
  parentId: number | null;
  triggerValue: string | null;
  type: 'TEXT' | 'YES_NO' | 'MULTIPLE_CHOICE' | 'MULTIPLE_CHOICE_FOLLOWUP';
  text: string;
  options: string[] | null;
};

export default function QuestionField({
  question,
  allQuestions,
  answers,
  setAnswer,
}: {
  question: Question;
  allQuestions: Question[];
  answers: Record<number, string>;
  setAnswer: (questionId: number, value: string) => void;
}) {
  const value = answers[question.id] ?? '';

  if (question.type === 'TEXT') {
    return (
      <div>
        <label htmlFor={`q-${question.id}`} className="label">
          {question.text}
        </label>
        <textarea
          id={`q-${question.id}`}
          value={value}
          onChange={(e) => setAnswer(question.id, e.target.value)}
          rows={3}
          className="field"
        />
      </div>
    );
  }

  const options = question.type === 'YES_NO' ? ['Тийм', 'Үгүй'] : (question.options ?? []);
  // Plain MULTIPLE_CHOICE questions never have follow-ups.
  const followUp =
    question.type === 'MULTIPLE_CHOICE' || !value
      ? undefined
      : allQuestions.find((q) => q.parentId === question.id && q.triggerValue === value);

  return (
    <fieldset>
      <legend className="label">{question.text}</legend>
      <div className={question.type === 'YES_NO' ? 'flex gap-2' : 'space-y-2'}>
        {options.map((opt) => (
          <label
            key={opt}
            className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 text-[15px] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-500 ${
              value === opt
                ? 'border-brand-500 bg-brand-50 text-slate-900'
                : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <input
              type="radio"
              name={`q-${question.id}`}
              checked={value === opt}
              onChange={() => setAnswer(question.id, opt)}
              className="h-4 w-4 accent-brand-600 outline-none"
            />
            {opt}
          </label>
        ))}
      </div>
      {followUp && (
        <div className="mt-5 border-l-2 border-brand-200 pl-5">
          <QuestionField
            question={followUp}
            allQuestions={allQuestions}
            answers={answers}
            setAnswer={setAnswer}
          />
        </div>
      )}
    </fieldset>
  );
}
