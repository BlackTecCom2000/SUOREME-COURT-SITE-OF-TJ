import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { lockBodyScroll } from '../../lib/scrollLock';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CalendarClock,
  Check,
  Copy,
  FileText,
  Gavel,
  Languages,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { aiClient, ChatMessage, Citation } from '../../services/aiClient';
import { getBestVoice, splitIntoChunks } from '../../utils/speech';

interface AILiveChatProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: Citation[];
  isGenerating?: boolean;
  failed?: boolean;
  stopped?: boolean;
  at: number;
}

interface QuickPrompt {
  id: string;
  icon: React.ElementType;
  title: string;
  hint: string;
  prompt: string;
}

const panelId = 'ai-live-chat-panel';
const titleId = 'ai-live-chat-title';

/**
 * Streaming text rendered letter by letter: each newly arrived character
 * drops in from above like falling sand and settles onto the baseline
 * (.sand-char in index.css). Already-mounted characters never re-animate,
 * so the effect only plays on the fresh tail of the stream. Words stay
 * grouped in inline-block spans so wrapping and spacing are unchanged.
 */
const SandText: React.FC<{ text: string }> = ({ text }) => {
  // Each character's delay is fixed when it first appears (35ms apart within
  // its chunk, capped) and stored — later re-renders during the stream must
  // not recompute it, or every delay collapses back to 0 before the fall.
  const delaysRef = useRef<number[]>([]);
  const prevLengthRef = useRef(0);
  const delays = useMemo(() => {
    const total = Array.from(text).length;
    const next = delaysRef.current.slice(0, total);
    const from = Math.min(prevLengthRef.current, total);
    for (let i = from; i < total; i += 1) {
      next[i] = Math.min((i - from) * 35, 700);
    }
    delaysRef.current = next;
    prevLengthRef.current = total;
    return next;
  }, [text]);

  let charIndex = 0;
  const delayFor = (index: number) => delays[index] ?? 0;

  return (
    <>
      {text.split('\n').map((line, lineIndex) => (
        <React.Fragment key={lineIndex}>
          {lineIndex > 0 && <br />}
          {line.split(/(\s+)/).map((part, partIndex) => {
            if (!part || /^\s+$/.test(part)) {
              charIndex += part.length;
              return <React.Fragment key={partIndex}>{part}</React.Fragment>;
            }
            const start = charIndex;
            charIndex += part.length;
            return (
              <span key={partIndex} className="inline-block whitespace-nowrap">
                {Array.from(part).map((ch, charOffset) => (
                  <span
                    key={charOffset}
                    className="sand-char"
                    style={{ animationDelay: `${delayFor(start + charOffset)}ms` }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            );
          })}
        </React.Fragment>
      ))}
    </>
  );
};

/**
 * The public AI legal assistant, docked to the bottom-right corner instead of
 * interrupting the page with a centred modal. It reuses the existing streaming
 * /api/ai/chat client, so the answers, citations and conversation ids are the
 * same; only the framing is new. The launcher stays mounted while the panel is
 * closed so a reply that is still streaming is not thrown away.
 */
export const AILiveChat: React.FC<AILiveChatProps> = ({
  isOpen,
  onOpen,
  onClose,
}) => {
  const { language, setLanguage } = useLanguage();
  const reduceMotion = useReducedMotion();

  const [query, setQuery] = useState('');
  // Lagging echo of the composer text rendered behind the textarea: it
  // trails the real text by a beat, like a soft shadow following typing.
  const [ghostQuery, setGhostQuery] = useState('');
  useEffect(() => {
    if (!query) {
      setGhostQuery('');
      return;
    }
    const timer = window.setTimeout(() => setGhostQuery(query), 380);
    return () => window.clearTimeout(timer);
  }, [query]);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const feedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const chunksRef = useRef<string[]>([]);
  const speechTimerRef = useRef<number | null>(null);
  const speechActiveRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  const t = (ru: string, tj: string, en: string) =>
    language === 'tj' ? tj : language === 'en' ? en : ru;

  const stopSpeech = useCallback(() => {
    if (!speechActiveRef.current && !speechTimerRef.current) return;
    speechActiveRef.current = false;
    if (speechTimerRef.current) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* speech is an enhancement, never a failure path */
    }
    chunksRef.current = [];
    setSpeakingId(null);
    setIsPaused(false);
  }, []);

  const speakChunk = (index: number) => {
    if (!speechActiveRef.current) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const chunks = chunksRef.current;
    if (index >= chunks.length) {
      stopSpeech();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    const best = getBestVoice(language);
    if (best) utterance.voice = best;
    utterance.lang = language === 'tj' ? 'ru-RU' : language === 'en' ? 'en-US' : 'ru-RU';
    utterance.rate = 0.95;
    utterance.pitch = 1.02;
    utterance.volume = 1;
    utterance.onend = () => {
      speechTimerRef.current = window.setTimeout(() => speakChunk(index + 1), 120);
    };
    utterance.onerror = () => stopSpeech();
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      stopSpeech();
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (speakingId === id && !isPaused) {
      try {
        window.speechSynthesis?.pause();
        setIsPaused(true);
      } catch {
        /* ignore */
      }
      return;
    }
    if (speakingId === id && isPaused) {
      try {
        window.speechSynthesis?.resume();
        setIsPaused(false);
      } catch {
        /* ignore */
      }
      return;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ignore */
    }
    const chunks = splitIntoChunks(text.replace(/\s+/g, ' '), 240);
    if (!chunks.length) return;
    chunksRef.current = chunks;
    speechActiveRef.current = true;
    setSpeakingId(id);
    setIsPaused(false);
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => speakChunk(0);
      window.setTimeout(() => speakChunk(0), 250);
    } else {
      speakChunk(0);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      /* clipboard can be blocked; the text stays selectable */
    }
  };

  /* Escape closes the panel and focus goes back to whatever opened it. */
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  /* A full-screen sheet on a phone must not let the page scroll underneath. */
  useEffect(() => {
    if (!isOpen) return;
    const mobile = window.matchMedia('(max-width: 639px)');
    let release: (() => void) | null = null;
    const sync = () => {
      if (mobile.matches && !release) {
        release = lockBodyScroll();
      } else if (!mobile.matches && release) {
        release();
        release = null;
      }
    };
    sync();
    mobile.addEventListener('change', sync);
    return () => {
      mobile.removeEventListener('change', sync);
      release?.();
    };
  }, [isOpen]);

  /* Desktop users land in the composer; phone users keep the page still. */
  useEffect(() => {
    if (isOpen) {
      restoreFocusRef.current = (document.activeElement as HTMLElement | null) ?? null;
      const timer = window.setTimeout(() => {
        if (window.matchMedia('(min-width: 640px)').matches) inputRef.current?.focus();
      }, 140);
      return () => window.clearTimeout(timer);
    }
    const previous = restoreFocusRef.current;
    if (!previous) return;
    restoreFocusRef.current = null;
    window.setTimeout(() => {
      // The launcher unmounts while the panel is open, so a click that started
      // the conversation leaves nothing to focus. Fall back to the launcher
      // that has just been re-mounted instead of dropping focus on <body>.
      if (previous.isConnected) previous.focus?.();
      else launcherRef.current?.focus();
    }, 0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) stopSpeech();
  }, [isOpen, stopSpeech]);

  useEffect(() => {
    if (speakingId) stopSpeech();
  }, [language]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      abortRef.current?.abort();
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (speechActiveRef.current) {
        speechActiveRef.current = false;
        try {
          window.speechSynthesis?.cancel();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  /* Keep the newest tokens in view without scrolling the page behind. */
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;
    const frame = window.requestAnimationFrame(() => {
      feed.scrollTop = feed.scrollHeight;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messages]);

  useEffect(() => {
    if (!query && inputRef.current) inputRef.current.style.height = '44px';
  }, [query]);

  const growComposer = (element: HTMLTextAreaElement) => {
    element.style.height = 'auto';
    element.style.height = `${Math.min(Math.max(element.scrollHeight, 44), 120)}px`;
  };

  const stopStreaming = () => {
    runIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setMessages((previous) =>
      previous.flatMap((message) => {
        if (!message.isGenerating) return [message];
        if (!message.text.trim()) return [];
        return [{ ...message, isGenerating: false, stopped: true }];
      }),
    );
    setAnnouncement(t('Ответ остановлен', 'Ҷавоб боздошта шуд', 'Response stopped'));
    inputRef.current?.focus();
  };

  const sendMessage = async (raw: string, appendUser = true) => {
    const text = raw.trim().slice(0, 4000);
    if (!text) return;

    runIdRef.current += 1;
    const runId = runIdRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const now = Date.now();
    const userMessage: UiMessage = {
      id: `user-${now}-${runId}`,
      role: 'user',
      text,
      at: now,
    };
    const assistantId = `assistant-${now}-${runId}`;

    const history: ChatMessage[] = messages
      .filter((message) => !message.isGenerating && !message.failed && message.text.trim())
      .slice(-24)
      .map((message) => ({ role: message.role, content: message.text }));
    // A retry re-sends the last question without appending it again, so it must
    // not also sit in the history as if the user had asked it twice.
    if (!appendUser && history[history.length - 1]?.role === 'user') history.pop();

    setMessages((previous) => [
      ...previous,
      ...(appendUser ? [userMessage] : []),
      { id: assistantId, role: 'assistant', text: '', isGenerating: true, at: now + 1 },
    ]);
    setQuery('');
    if (inputRef.current) inputRef.current.style.height = '44px';
    setIsStreaming(true);
    setAnnouncement('');

    let failed = false;
    const patch = (update: (message: UiMessage) => UiMessage) => {
      if (runIdRef.current !== runId) return;
      setMessages((previous) =>
        previous.map((message) => (message.id === assistantId ? update(message) : message)),
      );
    };

    await aiClient.streamChat(
      text,
      history,
      (token) => patch((message) => ({ ...message, text: message.text + token })),
      (citations) => patch((message) => ({ ...message, citations })),
      () => {
        if (runIdRef.current !== runId) return;
        failed = true;
        setIsStreaming(false);
        patch((message) => ({ ...message, isGenerating: false, failed: true }));
        setAnnouncement(
          t(
            'Не удалось получить ответ. Проверьте соединение и попробуйте снова.',
            'Ҷавоб гирифта нашуд. Пайвастшавӣ ва аз нав кӯшиш кунед.',
            'Could not get a response. Check your connection and try again.',
          ),
        );
      },
      (returnedConversationId) => {
        if (runIdRef.current !== runId) return;
        setIsStreaming(false);
        if (returnedConversationId) setConversationId(returnedConversationId);
        patch((message) => ({ ...message, isGenerating: false }));
        if (!failed) {
          setAnnouncement(t('Ответ готов', 'Ҷавоб омода аст', 'Response ready'));
        }
      },
      conversationId,
      controller.signal,
      language,
    );

    if (runIdRef.current === runId) {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const retry = (messageId: string) => {
    if (isStreaming) return;
    const lastUser = [...messages].reverse().find((message) => message.role === 'user');
    if (!lastUser) return;
    setMessages((previous) => previous.filter((message) => !message.failed && message.id !== messageId));
    void sendMessage(lastUser.text, false);
  };

  const clearChat = () => {
    if (isStreaming) return;
    runIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setConversationId(undefined);
    setQuery('');
    setIsStreaming(false);
    setAnnouncement(t('Новый диалог', 'Гуфтугӯи нав', 'New chat'));
    stopSpeech();
    inputRef.current?.focus();
  };

  const formatTime = (value: number) =>
    new Date(value).toLocaleTimeString(language === 'en' ? 'en-GB' : 'ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

  const quickPrompts: QuickPrompt[] = [
    {
      id: 'fee',
      icon: Calculator,
      title: t('Госпошлина', 'Боҷи давлатӣ', 'Court fee'),
      hint: t('Размер и расчёт', 'Андоза ва ҳисоб', 'Amount and calculation'),
      prompt: t(
        'Как рассчитать государственную пошлину при подаче иска?',
        'Боҷи давлатиро ҳангоми пешниҳоди даъво чӣ тавр ҳисоб кунам?',
        'How is the state court fee calculated when filing a claim?',
      ),
    },
    {
      id: 'appeal',
      icon: CalendarClock,
      title: t('Апелляция', 'Апеллятсия', 'Appeal'),
      hint: t('Сроки и порядок', 'Мӯҳлат ва тартиб', 'Deadlines and procedure'),
      prompt: t(
        'Каков срок подачи апелляционной жалобы?',
        'Мӯҳлати пешниҳоди шикояти апеллятсионӣ чӣ қадар аст?',
        'What is the deadline for filing an appeal?',
      ),
    },
    {
      id: 'signature',
      icon: ShieldCheck,
      title: t('Электронная подпись', 'Имзои электронӣ', 'E-signature'),
      hint: t('Требования ЭЦП', 'Талабот ба ЭИМ', 'E-signature requirements'),
      prompt: t(
        'Какие требования к документам с электронной подписью?',
        'Ба ҳуҷҷатҳои бо имзои электронӣ имзошуда кадом талаботҳо ҳастанд?',
        'What are the requirements for electronically signed documents?',
      ),
    },
    {
      id: 'filing',
      icon: FileText,
      title: t('Обращение в суд', 'Муроҷиат ба суд', 'File a claim'),
      hint: t('Как подать', 'Тарзи пешниҳод', 'How to submit'),
      prompt: t(
        'Как подать обращение в суд через портал?',
        'Чӣ тавр ба суд тавассути портал муроҷиат кунам?',
        'How do I file an application with the court through the portal?',
      ),
    },
  ];

  const panelMotion = reduceMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 18, scale: 0.985 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 14, scale: 0.985 },
        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            id={panelId}
            role="dialog"
            aria-labelledby={titleId}
            {...panelMotion}
            className="fixed inset-x-0 bottom-0 top-0 z-[80] flex h-[100dvh] w-full flex-col overflow-hidden border-0 border-theme-border bg-theme-solid text-theme-text shadow-2xl sm:bottom-5 sm:left-auto sm:right-5 sm:top-auto sm:h-[min(640px,calc(100dvh-8.5rem))] sm:w-[400px] sm:rounded-3xl sm:border"
          >
            {/* Header: the live status line is the "presence" of the assistant. */}
            <header className="flex shrink-0 items-start justify-between gap-3 bg-theme-bg/40 px-4 pb-3.5 pt-[max(1rem,env(safe-area-inset-top))] sm:px-5 sm:pt-4">
              <div className="flex min-w-0 flex-1 items-center justify-center gap-3 text-center">
                <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-theme-gold/40 bg-theme-gold text-theme-onGold">
                  <Sparkles size={20} strokeWidth={1.9} aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-theme-bg bg-status-success"
                  />
                </span>
                <div className="min-w-0 text-center">
                  <div className="flex min-w-0 items-center justify-center gap-2 text-center">
                    <h2
                      id={titleId}
                      className="w-full text-center font-display text-base font-semibold leading-tight text-theme-text break-words"
                    >
                      {t('AI-консультант', 'Машваратчии AI', 'AI legal adviser')}
                    </h2>
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center justify-center gap-1.5 font-mono text-2xs text-theme-textMuted text-center">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isStreaming ? 'bg-theme-gold' : 'bg-status-success'
                      }`}
                    />
                    {isStreaming
                      ? t('печатает…', 'мепичонад…', 'typing…')
                      : t('онлайн · отвечает сразу', 'онлайн · фавран ҷавоб медиҳад', 'online · replies instantly')}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={clearChat}
                  disabled={messages.length === 0 || isStreaming}
                  title={t('Новый диалог', 'Гуфтугӯи нав', 'New chat')}
                  aria-label={t('Новый диалог', 'Гуфтугӯи нав', 'New chat')}
                  className="tap-target grid h-10 w-10 place-items-center rounded-xl text-theme-textMuted transition-colors hover:bg-theme-surface hover:text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold disabled:pointer-events-none disabled:opacity-35"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  title={t('Закрыть', 'Пӯшидан', 'Close')}
                  aria-label={t('Закрыть', 'Пӯшидан', 'Close')}
                  className="tap-target grid h-10 w-10 place-items-center rounded-xl text-theme-textMuted transition-colors hover:bg-theme-surface hover:text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div
              ref={feedRef}
              aria-busy={isStreaming}
              className="flex-1 overflow-y-auto overscroll-contain bg-theme-bg/20"
            >
              {messages.length === 0 ? (
                <div className="px-4 py-5 sm:px-5 text-center">
                  <p className="w-full text-center font-mono text-2xs uppercase tracking-[0.18em] text-theme-textMuted">
                    {t('Юридический AI', 'Ёвари ҳуқуқии AI', 'Legal AI')}
                  </p>
                  <h3 className="mt-2 w-full text-center font-display text-2xl leading-tight text-theme-text">
                    {t('Чем помочь?', 'Чӣ гуна кӯмак расонам?', 'How can I help?')}
                  </h3>
                  <p className="mt-2 w-full text-center text-xs leading-relaxed text-theme-textSec">
                    {t(
                      'Задайте вопрос о пошлинах, сроках, документах или электронном правосудии. Отвечу по законодательству Республики Таджикистан.',
                      'Дар бораи боҷ, мӯҳлатҳо, ҳуҷҷатҳо ё адлияи электронӣ савол диҳед. Мутобиқи қонунгузории Ҷумҳурии Тоҷикистон ҷавоб медиҳам.',
                      'Ask about court fees, deadlines, documents or e-justice. I answer under the legislation of the Republic of Tajikistan.',
                    )}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {quickPrompts.map((quickPrompt) => {
                      const Icon = quickPrompt.icon;
                      return (
                        <button
                          key={quickPrompt.id}
                          type="button"
                          onClick={() => void sendMessage(quickPrompt.prompt)}
                          disabled={isStreaming}
                          className="tap-target group flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-theme-border bg-theme-surface/50 p-3 text-center transition-colors hover:border-theme-gold/50 hover:bg-theme-gold/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold disabled:opacity-50"
                        >
                          <span className="grid h-8 w-8 place-items-center rounded-lg border border-theme-gold/25 bg-theme-gold/10 text-theme-goldText transition-colors group-hover:border-theme-gold/50 group-hover:bg-theme-gold/15">
                            <Icon size={15} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 w-full text-center">
                            <span className="block w-full text-center text-xs font-semibold leading-snug text-theme-text">
                              {quickPrompt.title}
                            </span>
                            <span className="mt-0.5 block w-full font-mono text-2xs leading-snug text-theme-textMuted text-center">
                              {quickPrompt.hint}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4 px-4 py-4 sm:px-5">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`group flex gap-2.5 ${
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-theme-gold/30 bg-theme-gold/10 text-theme-goldText">
                          <Sparkles size={13} aria-hidden="true" />
                        </span>
                      )}

                      <div
                        className={`flex min-w-0 max-w-[86%] flex-col ${
                          message.role === 'user' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`w-full rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                            message.role === 'user'
                              ? 'rounded-tr-md bg-theme-gold text-theme-onGold'
                              : message.failed
                                ? 'rounded-tl-md border border-status-danger/40 bg-status-danger/10 text-theme-text'
                                : 'rounded-tl-md border border-theme-border bg-theme-surface text-theme-text'
                          }`}
                        >
                          {message.isGenerating && !message.text ? (
                            <span
                              className="flex items-center gap-1 py-0.5"
                              role="status"
                              aria-label={t('Печатает', 'Мепичонад', 'Typing')}
                            >
                              {[0, 160, 320].map((delay) => (
                                <span
                                  key={delay}
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full bg-theme-gold motion-safe:animate-bounce"
                                  style={{ animationDelay: `${delay}ms` }}
                                />
                              ))}
                            </span>
                          ) : (
                            <div className="whitespace-pre-wrap break-words select-text">
                              {message.role === 'assistant' ? (
                                <SandText text={message.text} />
                              ) : (
                                message.text
                              )}
                              {message.isGenerating && (
                                <span
                                  aria-hidden="true"
                                  className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 rounded-sm bg-theme-gold motion-safe:animate-pulse"
                                />
                              )}
                            </div>
                          )}

                          {message.failed && (
                            <div className="mt-1.5 flex items-start gap-1.5 text-2xs leading-relaxed">
                              <AlertCircle size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-status-danger" />
                              <span>
                                {t(
                                  'Не удалось получить ответ. Проверьте соединение и попробуйте снова.',
                                  'Ҷавоб гирифта нашуд. Пайвастшавӣ ва аз нав кӯшиш кунед.',
                                  'Could not get a response. Check your connection and try again.',
                                )}
                              </span>
                            </div>
                          )}

                          {message.citations && message.citations.length > 0 && (
                            <div className="mt-2.5 rounded-lg border border-theme-border/60 bg-theme-bg/30 px-2.5 py-2">
                              <p className="mb-1 flex items-center gap-1 font-mono text-2xs uppercase tracking-[0.12em] text-theme-textMuted">
                                <BookOpen size={10} aria-hidden="true" />
                                {t('Источники', 'Сарчашмаҳо', 'Sources')}
                              </p>
                              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                                {message.citations.map((citation, index) => (
                                  <li key={`${citation.title}-${index}`} className="min-w-0">
                                    {citation.url ? (
                                      <a
                                        href={citation.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-start gap-1 text-2xs leading-snug text-theme-textSec underline-offset-2 transition-colors hover:text-theme-goldText hover:underline"
                                      >
                                        <span className="min-w-0 break-words">{citation.title}</span>
                                      </a>
                                    ) : (
                                      <span className="block break-words text-2xs leading-snug text-theme-textSec">
                                        {citation.title}
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div className="mt-1 flex min-h-[24px] items-center gap-0.5 px-0.5">
                          <time
                            dateTime={new Date(message.at).toISOString()}
                            className="font-mono text-2xs text-theme-textMuted"
                          >
                            {formatTime(message.at)}
                          </time>
                          {message.stopped && (
                            <span className="ml-1 font-mono text-2xs text-theme-textMuted">
                              {t('остановлено', 'боздошта шуд', 'stopped')}
                            </span>
                          )}
                          {message.failed && (
                            <button
                              type="button"
                              onClick={() => retry(message.id)}
                              disabled={isStreaming}
                              className="tap-target ml-1 rounded-md px-1.5 py-0.5 font-mono text-2xs font-semibold text-theme-goldText underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold disabled:opacity-40"
                            >
                              {t('Повторить', 'Аз нав', 'Retry')}
                            </button>
                          )}
                          {message.role === 'assistant' &&
                            !message.isGenerating &&
                            message.text &&
                            !message.failed && (
                              <div className="flex items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => handleSpeak(message.id, message.text)}
                                  title={
                                    speakingId === message.id && !isPaused
                                      ? t('Пауза', 'Пауза', 'Pause')
                                      : speakingId === message.id && isPaused
                                        ? t('Продолжить', 'Идома', 'Resume')
                                        : t('Слушать', 'Шунидан', 'Listen')
                                  }
                                  aria-label={
                                    speakingId === message.id && !isPaused
                                      ? t('Пауза', 'Пауза', 'Pause')
                                      : speakingId === message.id && isPaused
                                        ? t('Продолжить', 'Идома', 'Resume')
                                        : t('Слушать', 'Шунидан', 'Listen')
                                  }
                                  className={`tap-target grid h-6 w-6 place-items-center rounded-md transition-colors hover:bg-theme-surface hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold ${
                                    speakingId === message.id ? 'text-theme-goldText' : 'text-theme-textMuted'
                                  }`}
                                >
                                  {speakingId === message.id && !isPaused ? (
                                    <Pause size={11} aria-hidden="true" />
                                  ) : speakingId === message.id && isPaused ? (
                                    <Play size={11} aria-hidden="true" />
                                  ) : (
                                    <Volume2 size={11} aria-hidden="true" />
                                  )}
                                </button>
                                {speakingId === message.id && (
                                  <button
                                    type="button"
                                    onClick={stopSpeech}
                                    title={t('Стоп', 'Қатъ', 'Stop')}
                                    aria-label={t('Стоп', 'Қатъ', 'Stop')}
                                    className="tap-target grid h-6 w-6 place-items-center rounded-md text-theme-textMuted transition-colors hover:bg-theme-surface hover:text-status-danger focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                                  >
                                    <VolumeX size={11} aria-hidden="true" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => void handleCopy(message.id, message.text)}
                                  title={t('Копировать', 'Нусха', 'Copy')}
                                  aria-label={t('Копировать', 'Нусха', 'Copy')}
                                  className="tap-target grid h-6 w-6 place-items-center rounded-md text-theme-textMuted transition-colors hover:bg-theme-surface hover:text-theme-goldText focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-gold"
                                >
                                  {copiedId === message.id ? (
                                    <Check size={11} aria-hidden="true" className="text-status-success" />
                                  ) : (
                                    <Copy size={11} aria-hidden="true" />
                                  )}
                                </button>
                              </div>
                            )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="shrink-0 bg-theme-bg/50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-4 sm:pb-3">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (isStreaming) stopStreaming();
                  else void sendMessage(query);
                }}
              >
                <div className="rounded-2xl border border-theme-border bg-theme-solid px-1.5 pb-1.5 pt-1 shadow-sm transition-colors focus-within:border-theme-gold/60">
                  <div className="relative">
                    {ghostQuery && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-words px-2.5 py-2.5 text-base leading-relaxed text-theme-textMuted/30 blur-[0.6px] sm:text-sm"
                      >
                        {ghostQuery}
                      </div>
                    )}
                  <textarea
                    ref={inputRef}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      growComposer(event.currentTarget);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        if (!isStreaming) void sendMessage(query);
                      }
                    }}
                    rows={1}
                    maxLength={4000}
                    enterKeyHint="send"
                    aria-label={t(
                      'Вопрос юридическому помощнику',
                      'Савол ба ёвари ҳуқуқӣ',
                      'Ask the legal assistant',
                    )}
                    placeholder={t(
                      'Задайте юридический вопрос…',
                      'Саволи ҳуқуқӣ диҳед…',
                      'Ask a legal question…',
                    )}
                    className="relative block min-h-[44px] max-h-[120px] w-full resize-none bg-transparent px-2.5 py-2.5 text-base leading-relaxed text-theme-text placeholder:text-theme-textMuted focus:outline-none sm:text-sm"
                  />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => setLanguage(language === 'tj' ? 'ru' : language === 'ru' ? 'en' : 'tj')}
                        title={t('Сменить язык', 'Иваз кардани забон', 'Change language')}
                        aria-label={t('Сменить язык', 'Иваз кардани забон', 'Change language')}
                        className="tap-target flex h-8 items-center gap-1 rounded-lg px-2 font-mono text-2xs font-semibold uppercase tracking-[0.12em] text-theme-textMuted transition-colors hover:bg-theme-bg/60 hover:text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
                      >
                        <Languages size={13} aria-hidden="true" />
                        {language}
                      </button>
                      <button
                        type="button"
                        onClick={clearChat}
                        disabled={messages.length === 0 || isStreaming}
                        title={t('Новый диалог', 'Гуфтугӯи нав', 'New chat')}
                        aria-label={t('Новый диалог', 'Гуфтугӯи нав', 'New chat')}
                        className="tap-target grid h-8 w-8 place-items-center rounded-lg text-theme-textMuted transition-colors hover:bg-theme-bg/60 hover:text-theme-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold disabled:pointer-events-none disabled:opacity-35"
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="submit"
                      title={
                        isStreaming
                          ? t('Остановить ответ', 'Ҷавобро боздоштан', 'Stop response')
                          : t('Отправить', 'Ирсол', 'Send')
                      }
                      aria-label={
                        isStreaming
                          ? t('Остановить ответ', 'Ҷавобро боздоштан', 'Stop response')
                          : t('Отправить', 'Ирсол', 'Send')
                      }
                      className="tap-target grid h-9 w-9 place-items-center rounded-xl bg-theme-gold text-theme-onGold transition-[filter,opacity] hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold focus-visible:ring-offset-2 focus-visible:ring-offset-theme-solid"
                    >
                      {isStreaming ? (
                        <Square size={13} aria-hidden="true" fill="currentColor" />
                      ) : (
                        <Gavel
                          size={18}
                          aria-hidden="true"
                          className={query.trim() ? undefined : 'gavel-blink'}
                        />
                      )}
                    </button>
                  </div>
                </div>

                <p className="mt-1.5 flex flex-wrap items-center justify-center gap-2 px-1 font-mono text-2xs leading-tight text-theme-textMuted text-center">
                  <span className="break-words text-center">
                    {t(
                      'AI может ошибаться · проверяйте нормы',
                      'AI метавонад хато кунад · меъёрҳоро тафтиш кунед',
                      'AI can make mistakes · verify the law',
                    )}
                  </span>
                  <span className="hidden shrink-0 sm:inline text-center">
                    {t('Enter — отправить', 'Enter — ирсол', 'Enter to send')}
                  </span>
                </p>
              </form>
            </div>

            <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {announcement}
            </p>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            ref={launcherRef}
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            aria-expanded={false}
            aria-controls={panelId}
            aria-label={t('AI-помощник онлайн — открыть чат', 'Ёвари AI онлайн — кушодан', 'AI Assistant online — open chat')}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 10 }}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="tap-target fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-[35] flex h-14 items-center gap-2.5 rounded-full border border-theme-gold/50 bg-theme-gold p-1.5 text-theme-onGold shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold focus-visible:ring-offset-2 focus-visible:ring-offset-theme-bg sm:bottom-5 sm:right-5 sm:pr-5"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-theme-onGold/10">
              <Sparkles size={20} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="hidden min-w-0 text-left sm:block">
              <span className="block truncate text-xs font-semibold leading-tight">
                {t('AI-помощник', 'Ёвари AI', 'AI Assistant')}
              </span>
              <span className="mt-0.5 flex items-center gap-1 font-mono text-2xs uppercase tracking-[0.14em] opacity-80">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-status-success ring-2 ring-theme-onGold/20"
                />
                {t('онлайн', 'онлайн', 'online')}
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};
