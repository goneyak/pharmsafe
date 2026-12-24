import { useRef, useState, type FormEvent } from 'react';
import { MessageSquare } from 'lucide-react';
import { FEEDBACK_MAX_LENGTH, sendFeedback } from '../domain/feedback';

type Status = 'writing' | 'sending' | 'sent' | 'failed';

/** 첫 화면 아래의 버튼과 의견 창. */
export function Feedback() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('writing');

  // 창을 닫아도 쓰던 글은 남긴다. 이미 보냈으면 새로 시작한다.
  function open() {
    if (status === 'sent') {
      setMessage('');
      setStatus('writing');
    }
    dialog.current?.showModal();
  }

  const close = () => dialog.current?.close();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (message.trim() === '' || status === 'sending') return;
    setStatus('sending');
    setStatus(await sendFeedback(message) ? 'sent' : 'failed');
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-100"
      >
        <MessageSquare size={16} /> 의견 보내기
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="feedback-title"
        onClick={event => { if (event.target === event.currentTarget) close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-0 text-left text-slate-900 shadow-2xl backdrop:bg-slate-900/40"
      >
        <form onSubmit={submit} className="p-6 space-y-4">
          <h2 id="feedback-title" className="text-lg font-black tracking-tight">의견 보내기</h2>
          {status === 'sent' ? (
            <p role="status" className="py-4 text-sm font-bold text-slate-700">보냈습니다. 감사합니다.</p>
          ) : (
            <>
              <textarea
                aria-label="내용"
                autoFocus
                required
                rows={5}
                maxLength={FEEDBACK_MAX_LENGTH}
                value={message}
                onChange={event => setMessage(event.target.value)}
                placeholder="틀린 내용, 안 나오는 약, 불편한 점"
                className="block w-full resize-none rounded-2xl border border-slate-200 p-4 text-base leading-relaxed placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <p className="text-xs font-medium text-slate-500">환자 이름 같은 개인정보는 적지 말아 주세요.</p>
              {status === 'failed' && (
                <p role="alert" className="text-sm font-bold text-rose-600">보내지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
              )}
            </>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className="rounded-full px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100">닫기</button>
            {status !== 'sent' && (
              <button
                type="submit"
                disabled={message.trim() === '' || status === 'sending'}
                className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-700 disabled:bg-slate-300"
              >
                {status === 'sending' ? '보내는 중' : '보내기'}
              </button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
