'use client';

import { useId, useState } from 'react';
import axios from 'axios';
import { FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import { useDialog } from '@/components/useDialog';
import { apiError } from '@/utils/apiError';

export type QuestionType =
  | 'TEXT'
  | 'YES_NO'
  | 'MULTIPLE_CHOICE'
  | 'MULTIPLE_CHOICE_FOLLOWUP';

export type Question = {
  id: number;
  topicId: number;
  parentId: number | null;
  triggerValue: string | null;
  type: QuestionType;
  text: string;
  options: string[] | null;
  order: number;
};

const TYPE_LABELS: Record<QuestionType, string> = {
  TEXT: 'Бичгээр хариулах',
  YES_NO: 'Тийм / Үгүй',
  MULTIPLE_CHOICE: 'Сонголттой',
  MULTIPLE_CHOICE_FOLLOWUP: 'Сонголттой, нэмэлт асуулттай',
};

type Props = {
  question: Question;
  allQuestions: Question[];
  topicId: number;
  onChanged: () => unknown;
  onError: (message: string) => void;
};

export default function QuestionEditor({ question, allQuestions, topicId, onChanged, onError }: Props) {
  const id = useId();
  const { confirm, dialog } = useDialog();
  const [type, setType] = useState<QuestionType>(question.type);
  const [text, setText] = useState(question.text);
  const [options, setOptions] = useState<string[]>(
    question.options && question.options.length ? question.options : ['', '']
  );
  const [busy, setBusy] = useState(false);

  const hasOptions = type === 'MULTIPLE_CHOICE' || type === 'MULTIPLE_CHOICE_FOLLOWUP';
  const filled = options.filter((o) => o.trim());
  const changed =
    type !== question.type ||
    text !== question.text ||
    (hasOptions && JSON.stringify(filled) !== JSON.stringify(question.options ?? []));

  /** Runs one request, then reloads the questions. */
  const act = async (request: () => Promise<unknown>, failure: string) => {
    setBusy(true);
    try {
      await request();
      await onChanged();
    } catch (err) {
      onError(apiError(err, failure));
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    act(
      () =>
        axios.put(`/api/feedbackQuestions?id=${question.id}`, {
          text,
          type,
          options: hasOptions ? filled : undefined,
        }),
      'Асуултыг хадгалж чадсангүй.'
    );

  const remove = async () => {
    if (!(await confirm('Энэ асуултыг устгах уу? Дотор нь байгаа нэмэлт асуулт ч устана.'))) return;
    await act(() => axios.delete(`/api/feedbackQuestions?id=${question.id}`), 'Асуултыг устгаж чадсангүй.');
  };

  /** The question asked only after `answer` was chosen, or a button to add one. */
  const followUp = (answer: string) => {
    const existing = allQuestions.find((q) => q.parentId === question.id && q.triggerValue === answer);
    return existing ? (
      <div className="mt-3 border-l-2 border-brand-200 pl-4">
        <p className="mb-2 text-[14px] text-slate-500">«{answer}» гэж хариулбал</p>
        <QuestionEditor
          key={existing.id}
          question={existing}
          allQuestions={allQuestions}
          topicId={topicId}
          onChanged={onChanged}
          onError={onError}
        />
      </div>
    ) : (
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          act(
            () =>
              axios.post('/api/feedbackQuestions', {
                topicId,
                parentId: question.id,
                triggerValue: answer,
                type: 'TEXT',
                text: '',
                order: 0,
              }),
            'Нэмэлт асуултыг нэмж чадсангүй.'
          )
        }
        className="link mt-1.5 text-[14px]"
      >
        <FiPlus size={15} aria-hidden="true" />
        «{answer}» гэвэл гарах асуулт нэмэх
      </button>
    );
  };

  return (
    <div className="card p-5">
      {dialog}
      <div className="grid gap-4 sm:grid-cols-[1fr_230px]">
        <div>
          <label htmlFor={`${id}-text`} className="label">
            Асуулт
          </label>
          <input id={`${id}-text`} value={text} onChange={(e) => setText(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-type`} className="label">
            Хариултын хэлбэр
          </label>
          <select
            id={`${id}-type`}
            value={type}
            onChange={(e) => setType(e.target.value as QuestionType)}
            className="field"
          >
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasOptions && (
        <fieldset className="mt-5">
          <legend className="label">Сонголтууд</legend>
          <div className="space-y-2">
            {options.map((opt, i) => {
              const saved = question.options?.[i];
              return (
                <div key={i}>
                  <div className="flex items-center gap-1">
                    <input
                      aria-label={`Сонголт ${i + 1}`}
                      value={opt}
                      onChange={(e) => setOptions((o) => o.map((v, idx) => (idx === i ? e.target.value : v)))}
                      className="field"
                    />
                    <button
                      type="button"
                      onClick={() => setOptions((o) => o.filter((_, idx) => idx !== i))}
                      aria-label={`Сонголт ${i + 1}-ийг хасах`}
                      className="btn-icon"
                    >
                      <FiX size={17} />
                    </button>
                  </div>
                  {type === 'MULTIPLE_CHOICE_FOLLOWUP' && saved && followUp(saved)}
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => setOptions((o) => [...o, ''])} className="link mt-3">
            <FiPlus size={16} aria-hidden="true" />
            Сонголт нэмэх
          </button>
        </fieldset>
      )}

      {type === 'YES_NO' && <div className="mt-4">{followUp('Тийм')}</div>}

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <button type="button" onClick={save} disabled={busy || !changed} className="btn-secondary btn-sm">
          {busy ? 'Түр хүлээнэ үү…' : changed ? 'Хадгалах' : 'Хадгалагдсан'}
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          aria-label="Асуултыг устгах"
          className="btn-icon hover:bg-rose-50 hover:text-rose-700"
        >
          <FiTrash2 size={16} />
        </button>
      </div>
    </div>
  );
}
