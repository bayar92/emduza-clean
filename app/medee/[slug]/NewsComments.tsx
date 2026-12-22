'use client';

import { useEffect, useState } from 'react';
import { FiThumbsDown, FiThumbsUp } from 'react-icons/fi';
import { formatDate } from '@/utils/format';

interface NewsCommentsProps {
  newsId: number;
}

interface Comment {
  id: number;
  content: string;
  name: string;
  createdAt: string;
  likes: number;
  dislikes: number;
  newsId: number;
}

const voteCls =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[14px] tabular-nums text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900';

export default function NewsComments({ newsId }: NewsCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/comments?newsId=${newsId}`)
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setComments(data))
      .catch(() => {});
  }, [newsId]);

  const submitComment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, content: comment, newsId }),
    });
    if (res.ok) {
      const c: Comment = await res.json();
      setComments([c, ...comments]);
      setName('');
      setComment('');
    }
    setSubmitting(false);
  };

  const like = async (id: number) => {
    const res = await fetch(`/api/comments/${id}/like`, { method: 'POST' });
    const updated: Comment = await res.json();
    setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };

  const dislike = async (id: number) => {
    const res = await fetch(`/api/comments/${id}/dislike`, { method: 'POST' });
    const updated: Comment = await res.json();
    setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };

  return (
    <section className="mt-16 max-w-[720px] border-t border-slate-200 pt-10">
      <h2 className="text-[22px] font-semibold tracking-[-0.015em] text-slate-900">
        Сэтгэгдэл{' '}
        {comments.length > 0 && (
          <span className="font-normal tabular-nums text-slate-400">{comments.length}</span>
        )}
      </h2>

      {comments.length > 0 && (
        <ul className="mt-2 divide-y divide-slate-200">
          {comments.map((c) => (
            <li key={c.id} className="py-5">
              <p className="flex items-baseline gap-3">
                <span className="text-[16px] font-medium text-slate-900">{c.name}</span>
                <time dateTime={c.createdAt} className="text-[14px] tabular-nums text-slate-500">
                  {formatDate(c.createdAt)}
                </time>
              </p>
              <p className="mt-1 text-[16px] leading-relaxed break-words">{c.content}</p>
              <div className="-ml-2.5 mt-2 flex gap-1">
                <button type="button" onClick={() => like(c.id)} aria-label={`Таалагдсан: ${c.likes}`} className={voteCls}>
                  <FiThumbsUp size={15} aria-hidden="true" /> {c.likes}
                </button>
                <button type="button" onClick={() => dislike(c.id)} aria-label={`Таалагдаагүй: ${c.dislikes}`} className={voteCls}>
                  <FiThumbsDown size={15} aria-hidden="true" /> {c.dislikes}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submitComment} className="mt-6 space-y-4">
        <div>
          <label htmlFor="comment-name" className="label">
            Нэр
          </label>
          <input
            id="comment-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
            className="field sm:max-w-[320px]"
          />
        </div>
        <div>
          <label htmlFor="comment-text" className="label">
            Сэтгэгдэл
          </label>
          <textarea
            id="comment-text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            required
            className="field"
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Илгээж байна…' : 'Сэтгэгдэл илгээх'}
        </button>
      </form>
    </section>
  );
}
