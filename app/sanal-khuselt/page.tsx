'use client';

import { useId, useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import { FiCheck, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import FooterNavBar from '@/components/FooterNavBarClient';
import PageHeader from '@/components/PageHeader';
import TopNavBar from '@/components/TopNavBarClient';
import { DEFAULT_CONTACT, mailtoHref, telHref, type ContactInfoData } from '@/utils/contact';
import { jsonFetcher } from '@/utils/swr';
import QuestionField, { type Question } from './QuestionField';

type Topic = { id: number; title: string; questions: Question[] };
type Contact = { name: string; phone: string; email: string };

const MODES = [
  {
    id: 'simple',
    label: 'Чөлөөт санал',
    text: 'Санал, хүсэлт, гомдлоо өөрийн үгээр бичиж илгээнэ үү.',
  },
  {
    id: 'survey',
    label: 'Судалгаа',
    text: 'Сэдвээ сонгоод бэлтгэсэн асуултуудад хариулна уу.',
  },
] as const;

export default function SanalKhuseltPage() {
  const [mode, setMode] = useState<(typeof MODES)[number]['id']>('simple');
  const [done, setDone] = useState(false);
  // Shared by both forms, so switching between them keeps what was typed.
  const [contact, setContact] = useState<Contact>({ name: '', phone: '', email: '' });

  return (
    <>
      <TopNavBar />
      <PageHeader
        title="Санал хүсэлт"
        description="Таны санал тусламж, үйлчилгээг сайжруулахад тусална."
      />
      <div className="wrap grid min-h-[50vh] items-start gap-6 py-10 md:py-16 lg:grid-cols-[minmax(0,760px)_1fr] lg:gap-10">
        <div className="card p-5 shadow-[var(--shadow-card)] md:p-9">
          {done ? (
            <Thanks onAgain={() => setDone(false)} />
          ) : (
            <>
              <div role="group" aria-label="Илгээх хэлбэр" className="tabs">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="tab"
                    aria-pressed={mode === m.id}
                    onClick={() => setMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="mb-8 mt-6 text-[16px] text-slate-600">
                {MODES.find((m) => m.id === mode)!.text}
              </p>
              {mode === 'simple' ? (
                <SimpleForm contact={contact} setContact={setContact} onDone={() => setDone(true)} />
              ) : (
                <SurveyForm contact={contact} setContact={setContact} onDone={() => setDone(true)} />
              )}
            </>
          )}
        </div>
        <ContactPanel />
      </div>
      <FooterNavBar />
    </>
  );
}

/** Other ways to reach the council. The same details as in the footer. */
function ContactPanel() {
  const { data } = useSWR<ContactInfoData>('/api/contact', jsonFetcher, { revalidateOnFocus: false });
  const contact = data ?? DEFAULT_CONTACT;
  const rows = [
    { icon: FiPhone, label: 'Утас', text: contact.phone, href: telHref(contact.phone) },
    { icon: FiMail, label: 'Цахим шуудан', text: contact.email, href: mailtoHref(contact.email) },
    { icon: FiMapPin, label: 'Хаяг', text: contact.address, href: null },
  ].filter((row) => row.text);

  return (
    <aside className="rounded-2xl bg-brand-50 p-5 md:p-7 lg:sticky lg:top-28">
      <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-slate-900">Бусад холбоо барих суваг</h2>
      <dl className="mt-5 space-y-5">
        {rows.map(({ icon: Icon, label, text, href }) => (
          <div key={label} className="grid grid-cols-[44px_1fr] items-center gap-x-4">
            <span className="row-span-2 flex h-11 w-11 items-center justify-center self-start rounded-full bg-white text-brand-600">
              <Icon size={19} aria-hidden="true" />
            </span>
            <dt className="text-[14px] leading-tight text-slate-600">{label}</dt>
            <dd className="mt-1 text-[16px] font-medium leading-snug text-slate-900">
              {href ? (
                <a href={href} className="underline-offset-4 hover:text-brand-700 hover:underline">
                  {text}
                </a>
              ) : (
                text
              )}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function Thanks({ onAgain }: { onAgain: () => void }) {
  return (
    <div role="status">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-leaf-100 text-leaf-700">
        <FiCheck size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-[26px] font-semibold tracking-[-0.02em] text-slate-900">
        Санал тань хүлээн авлаа
      </h2>
      <p className="mt-2 text-[16px] text-slate-600">Цаг гаргаж илгээсэнд баярлалаа.</p>
      <button type="button" onClick={onAgain} className="btn-secondary mt-7">
        Дахин санал илгээх
      </button>
    </div>
  );
}

type FormProps = {
  contact: Contact;
  setContact: (c: Contact) => void;
  onDone: () => void;
};

/** Sends to /api/feedback and keeps the button / error state. */
function useSubmit(onDone: () => void) {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (payload: Record<string, unknown>) => {
    setError('');
    setSubmitting(true);
    try {
      await axios.post('/api/feedback', payload);
      onDone();
      window.scrollTo({ top: 0 });
    } catch (err) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.error : null;
      setError(msg || 'Илгээж чадсангүй. Интернэт холболтоо шалгаад дахин оролдоно уу.');
    } finally {
      setSubmitting(false);
    }
  };

  return { error, submitting, submit };
}

function SimpleForm({ contact, setContact, onDone }: FormProps) {
  const [message, setMessage] = useState('');
  const { error, submitting, submit } = useSubmit(onDone);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit({ ...contact, message });
      }}
      className="space-y-6"
    >
      <div>
        <label htmlFor="message" className="label">
          Санал хүсэлт
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={6}
          className="field"
        />
      </div>
      <ContactFields contact={contact} setContact={setContact} />
      <FormFooter error={error} submitting={submitting} />
    </form>
  );
}

function SurveyForm({ contact, setContact, onDone }: FormProps) {
  const { data: topics } = useSWR<Topic[]>('/api/feedbackTopics', jsonFetcher);
  const [topicId, setTopicId] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const { error, submitting, submit } = useSubmit(onDone);

  if (topics?.length === 0) {
    return <p className="text-[16px] text-slate-500">Одоогоор нээлттэй судалгаа алга.</p>;
  }

  const topic = topics?.find((t) => t.id === topicId) ?? null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit({
          topicId,
          ...contact,
          answers: Object.entries(answers).map(([questionId, answer]) => ({
            questionId: Number(questionId),
            answer,
          })),
        });
      }}
      className="space-y-6"
    >
      <div>
        <label htmlFor="topic" className="label">
          Сэдэв
        </label>
        <select
          id="topic"
          value={topicId ?? ''}
          onChange={(e) => {
            setTopicId(e.target.value ? Number(e.target.value) : null);
            setAnswers({});
          }}
          required
          className="field"
        >
          <option value="" disabled>
            Сэдэв сонгоно уу
          </option>
          {topics?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {topic?.questions
        .filter((q) => q.parentId === null)
        .map((q) => (
          <QuestionField
            key={q.id}
            question={q}
            allQuestions={topic.questions}
            answers={answers}
            setAnswer={(id, value) => setAnswers((prev) => ({ ...prev, [id]: value }))}
          />
        ))}

      <ContactFields contact={contact} setContact={setContact} />
      <FormFooter error={error} submitting={submitting} />
    </form>
  );
}

function ContactFields({ contact, setContact }: Pick<FormProps, 'contact' | 'setContact'>) {
  const id = useId();
  const field = (key: keyof Contact) => ({
    id: `${id}-${key}`,
    value: contact[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setContact({ ...contact, [key]: e.target.value }),
    required: true,
    className: 'field',
  });

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <label htmlFor={`${id}-name`} className="label">
          Нэр
        </label>
        <input {...field('name')} maxLength={200} autoComplete="name" />
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className="label">
          Утасны дугаар
        </label>
        <input {...field('phone')} type="tel" maxLength={30} autoComplete="tel" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-email`} className="label">
          Имэйл хаяг
        </label>
        <input {...field('email')} type="email" autoComplete="email" />
      </div>
    </div>
  );
}

function FormFooter({ error, submitting }: { error: string; submitting: boolean }) {
  return (
    <div className="space-y-5">
      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-[15px] text-rose-800">
          {error}
        </p>
      )}
      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? 'Илгээж байна…' : 'Илгээх'}
      </button>
    </div>
  );
}
