'use client';

import { useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import { FiChevronDown, FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminPage, { Empty, Spinner } from '@/components/admin/AdminPage';
import { useNotice } from '@/components/admin/useNotice';
import { useDialog } from '@/components/useDialog';
import withAuth from '@/components/withAuth';
import { apiError } from '@/utils/apiError';
import { formatDate } from '@/utils/format';
import { jsonFetcher } from '@/utils/swr';
import QuestionEditor, { type Question } from './QuestionEditor';

type Topic = { id: number; title: string; questions: Question[] };
type Answer = { question: string; answer: string };
type Submission = {
  id: number;
  topicTitle: string | null;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  answers: Answer[] | null;
  createdAt: string;
};

function SanalHuselt() {
  const [tab, setTab] = useState<'inbox' | 'survey'>('inbox');
  const { notice, ok, fail } = useNotice();
  const { data, isLoading, error } = useSWR<Submission[]>('/api/feedback', jsonFetcher);
  const submissions = Array.isArray(data) ? data : [];

  return (
    <AdminPage
      title="Санал хүсэлт"
      width="max-w-5xl"
      notice={notice ?? (error ? { tone: 'error', message: 'Ирсэн саналуудыг татаж чадсангүй.' } : null)}
    >
      <div role="group" aria-label="Хэсэг" className="tabs mb-8">
        <button type="button" className="tab" aria-pressed={tab === 'inbox'} onClick={() => setTab('inbox')}>
          Ирсэн санал{submissions.length > 0 && ` (${submissions.length})`}
        </button>
        <button type="button" className="tab" aria-pressed={tab === 'survey'} onClick={() => setTab('survey')}>
          Судалгааны асуулт
        </button>
      </div>
      {tab === 'survey' ? (
        <Survey ok={ok} fail={fail} />
      ) : isLoading ? (
        <Spinner />
      ) : (
        <Inbox submissions={submissions} />
      )}
    </AdminPage>
  );
}

function Inbox({ submissions }: { submissions: Submission[] }) {
  if (submissions.length === 0) return <Empty>Санал хараахан ирээгүй.</Empty>;
  return (
    <ul className="divide-y divide-slate-200 border-y border-slate-200">
      {submissions.map((s) => (
        <li key={s.id}>
          <details className="group">
            <summary className="flex list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-medium text-slate-900">{s.name}</span>
                <span className="mt-0.5 block truncate text-[15px] text-slate-600">
                  {s.message ?? s.topicTitle ?? 'Судалгаа'}
                </span>
              </span>
              <span className="shrink-0 text-[14px] tabular-nums text-slate-500">{formatDate(s.createdAt)}</span>
              <FiChevronDown
                size={18}
                aria-hidden="true"
                className="shrink-0 text-slate-400 transition-transform duration-150 group-open:rotate-180"
              />
            </summary>
            <div className="max-w-[68ch] space-y-5 pb-7">
              <p className="flex flex-wrap gap-x-6 gap-y-1">
                <a href={`mailto:${s.email}`} className="link">
                  {s.email}
                </a>
                <a href={`tel:${s.phone}`} className="link">
                  {s.phone}
                </a>
              </p>
              {s.message ? (
                <p className="whitespace-pre-wrap break-words text-[16px] leading-relaxed">{s.message}</p>
              ) : s.answers?.length ? (
                <dl className="space-y-4">
                  {s.answers.map((a, i) => (
                    <div key={i}>
                      <dt className="text-[14px] text-slate-500">{a.question}</dt>
                      <dd className="mt-0.5 break-words text-[16px] leading-relaxed">{a.answer}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-[15px] text-slate-500">Хариулт өгөөгүй.</p>
              )}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

function Survey({ ok, fail }: { ok: (message: string) => void; fail: (message: string) => void }) {
  const { confirm, dialog } = useDialog();
  const { data, isLoading, error, mutate } = useSWR<Topic[]>('/api/feedbackTopics', jsonFetcher);
  const topics = Array.isArray(data) ? data : [];
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState('');

  // The first topic is open until another one is chosen.
  const topic = topics.find((t) => t.id === chosenId) ?? topics[0];
  const questions = topic?.questions.filter((q) => q.parentId === null) ?? [];

  const addTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const { data: created } = await axios.post<Topic>('/api/feedbackTopics', { title: newTitle.trim() });
      setNewTitle('');
      await mutate();
      setChosenId(created.id);
    } catch (err) {
      fail(apiError(err, 'Сэдвийг нэмж чадсангүй.'));
    }
  };

  const deleteTopic = async (t: Topic) => {
    if (!(await confirm(`«${t.title}» сэдвийг устгах уу? Дотор нь байгаа бүх асуулт устана.`))) return;
    try {
      await axios.delete(`/api/feedbackTopics?id=${t.id}`);
      await mutate();
      ok('Сэдэв устлаа.');
    } catch (err) {
      fail(apiError(err, 'Сэдвийг устгаж чадсангүй.'));
    }
  };

  const addQuestion = async () => {
    try {
      await axios.post('/api/feedbackQuestions', {
        topicId: topic.id,
        type: 'TEXT',
        text: '',
        order: questions.length,
      });
      await mutate();
    } catch (err) {
      fail(apiError(err, 'Асуултыг нэмж чадсангүй.'));
    }
  };

  if (isLoading) return <Spinner />;
  if (error) return <Empty>Сэдвүүдийг татаж чадсангүй. Хуудсаа дахин ачаална уу.</Empty>;

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[280px_1fr]">
      {dialog}
      <section>
        <h2 className="text-[16px] font-semibold text-slate-900">Сэдвүүд</h2>
        <ul className="mt-3 space-y-0.5">
          {topics.map((t) => (
            <li key={t.id} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setChosenId(t.id)}
                aria-pressed={t.id === topic?.id}
                className={`min-w-0 flex-1 rounded-lg px-3 py-2 text-left text-[15px] font-medium leading-snug transition-colors ${
                  t.id === topic?.id ? 'bg-brand-100 text-brand-800' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t.title}
              </button>
              <button
                type="button"
                onClick={() => deleteTopic(t)}
                aria-label={`Устгах: ${t.title}`}
                className="btn-icon hover:bg-rose-50 hover:text-rose-700"
              >
                <FiTrash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={addTopic} className="mt-4 flex gap-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            aria-label="Шинэ сэдвийн нэр"
            placeholder="Шинэ сэдэв"
            className="field"
          />
          <button type="submit" disabled={!newTitle.trim()} className="btn-secondary px-4" aria-label="Сэдэв нэмэх">
            <FiPlus size={17} />
          </button>
        </form>
      </section>

      <section className="min-w-0">
        {!topic ? (
          <p className="text-[15px] text-slate-600">
            Эхлээд сэдэв нэмнэ үү. Иргэд сэдвээ сонгоод түүний асуултуудад хариулна.
          </p>
        ) : (
          <>
            <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-slate-900">{topic.title}</h2>
            <div className="mt-5 space-y-4">
              {questions.map((q) => (
                <QuestionEditor
                  key={q.id}
                  question={q}
                  allQuestions={topic.questions}
                  topicId={topic.id}
                  onChanged={mutate}
                  onError={fail}
                />
              ))}
            </div>
            <button type="button" onClick={addQuestion} className="btn-secondary mt-5">
              <FiPlus size={17} aria-hidden="true" />
              Асуулт нэмэх
            </button>
          </>
        )}
      </section>
    </div>
  );
}

export default withAuth(SanalHuselt);
