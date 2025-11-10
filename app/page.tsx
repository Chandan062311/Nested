'use client';

import { FormEvent, useCallback, useMemo, useState } from "react";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  meta?: string;
};

type MemoryEvent =
  | undefined
  | {
      type: "stored" | "retrieved" | "unknown";
      subject?: string;
      description?: string;
    };

type FlashCard = {
  title: string;
  front: string;
  back: string;
  accent: string;
};

type ColumnProps = {
  title: string;
  subtitle: string;
  footnote: string;
  accent: string;
  messages: ChatMessage[];
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSubmit: (message: string) => Promise<void>;
  onClear: () => void;
};

const createId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function ChatColumn({
  title,
  subtitle,
  footnote,
  accent,
  messages,
  input,
  loading,
  onInputChange,
  onSubmit,
  onClear,
}: ColumnProps) {
  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!input.trim() || loading) {
        return;
      }
      await onSubmit(input.trim());
    },
    [input, loading, onSubmit],
  );

  const latestMessageId = messages.length ? messages[messages.length - 1]?.id : undefined;

  return (
    <section className="flex h-full min-h-[28rem] w-full flex-col rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/60 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
      <header className="mb-4 space-y-2">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
      </header>

      <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-6 text-slate-800 shadow-inner dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-200">
        <div className="absolute inset-x-0 top-0 h-1" style={{ background: accent }} />
        <div className="flex h-full flex-col gap-3 overflow-y-auto pt-2">
          {messages.length === 0 ? (
            <p className="mt-12 text-center text-slate-500 dark:text-slate-400">
              Start the experiment by asking about the Chrono-Wrench.
            </p>
          ) : (
            messages.map((message) => (
              <article
                key={message.id}
                className={`rounded-2xl px-4 py-3 transition ${
                  message.role === "user"
                    ? "ml-auto bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                    : "mr-auto bg-slate-200/70 text-slate-900 dark:bg-slate-800/80 dark:text-slate-100"
                } ${message.id === latestMessageId ? "animate-fade-in-up shadow-lg shadow-slate-900/10" : ""}`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.meta ? (
                  <p className="mt-2 text-xs uppercase tracking-wide text-slate-500">
                    {message.meta}
                  </p>
                ) : null}
              </article>
            ))
          )}
        </div>
      </div>

      <form className="mt-4 flex flex-col gap-3 md:flex-row" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor={`${title}-input`}>
          Send a message
        </label>
        <input
          id={`${title}-input`}
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="Type your message..."
          className="flex-1 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            {loading ? "Thinking..." : "Send"}
          </button>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center justify-center rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
          >
            Clear Context
          </button>
        </div>
      </form>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{footnote}</p>
    </section>
  );
}

export default function Home() {
  const [amnesiacMessages, setAmnesiacMessages] = useState<ChatMessage[]>([]);
  const [nestedMessages, setNestedMessages] = useState<ChatMessage[]>([]);
  const [amnesiacInput, setAmnesiacInput] = useState("");
  const [nestedInput, setNestedInput] = useState("");
  const [amnesiacLoading, setAmnesiacLoading] = useState(false);
  const [nestedLoading, setNestedLoading] = useState(false);

  const sharedPrompt = useMemo(
    () =>
      "Teach both models about the Chrono-Wrench, then clear the chat to see who remembers.",
    [],
  );

  const flashCards = useMemo<FlashCard[]>(
    () => [
      {
        title: "Teach",
        front: "Prime both learners",
        back: "Ask what a Chrono-Wrench is, then share your made-up fact.",
        accent: "from-orange-400 via-amber-300 to-yellow-200",
      },
      {
        title: "Clear",
        front: "Wipe the slate",
        back: "Tap Clear Context to emulate closing the tab on each model.",
        accent: "from-indigo-400 via-sky-400 to-cyan-300",
      },
      {
        title: "Compare",
        front: "Spot the memory",
        back: "Ask again. The nested learner recalls from disk while the transformer forgets.",
        accent: "from-fuchsia-400 via-rose-400 to-red-300",
      },
    ],
    [],
  );

  const sendAmnesiac = useCallback(
    async (message: string) => {
      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: message,
      };

      setAmnesiacMessages((prev) => [...prev, userMessage]);
      setAmnesiacInput("");
      setAmnesiacLoading(true);

      try {
        const response = await fetch("/api/chat-amnesiac", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: sharedPrompt,
            messages: [...amnesiacMessages, userMessage].map(({ role, content }) => ({
              role,
              content,
            })),
          }),
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error ?? "The amnesiac model could not respond.");
        }

        const assistantMessage: ChatMessage = {
          id: createId(),
          role: "assistant",
          content:
            payload.message?.content ??
            "(The amnesiac model was silent. Check your OpenRouter credentials.)",
        };

        setAmnesiacMessages((prev) => [...prev, assistantMessage]);
      } catch (error) {
        const fallback: ChatMessage = {
          id: createId(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong when contacting the amnesiac model.",
        };
        setAmnesiacMessages((prev) => [...prev, fallback]);
      } finally {
        setAmnesiacLoading(false);
      }
    },
    [amnesiacMessages, sharedPrompt],
  );

  const sendNested = useCallback(
    async (message: string) => {
      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: message,
      };

      setNestedMessages((prev) => [...prev, userMessage]);
      setNestedInput("");
      setNestedLoading(true);

      try {
        const response = await fetch("/api/chat-nested", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
          }),
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error ?? "The nested learner could not respond.");
        }

        const meta = createMeta(payload.memoryEvent as MemoryEvent);

        const assistantMessage: ChatMessage = {
          id: createId(),
          role: "assistant",
          content:
            payload.message?.content ??
            payload.content ??
            "The nested learner processed the update silently.",
          meta,
        };

        setNestedMessages((prev) => [...prev, assistantMessage]);
      } catch (error) {
        const fallback: ChatMessage = {
          id: createId(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong when contacting the nested learner.",
        };
        setNestedMessages((prev) => [...prev, fallback]);
      } finally {
        setNestedLoading(false);
      }
    },
    [],
  );

  const clearAmnesiac = useCallback(() => {
    setAmnesiacMessages([]);
  }, []);

  const clearNested = useCallback(() => {
    setNestedMessages([]);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_55%)]" />
        <div className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-gradient-to-tr from-indigo-500/30 via-sky-400/20 to-transparent blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-gradient-to-tr from-fuchsia-500/30 via-rose-400/20 to-transparent blur-3xl" />
      </div>

      <div className="relative z-10 px-4 py-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-10">
          <header className="space-y-4 text-center">
            <span className="inline-flex animate-fade-in-up items-center rounded-full border border-slate-700/70 bg-slate-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-slate-300">
              Nested Learning Demo
            </span>
            <p className="animate-fade-in-up text-xs font-semibold uppercase tracking-[0.45em] text-slate-400">
              A product of Chandan AI Labs
            </p>
            <h1 className="animate-fade-in-up text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
              The Amnesiac vs. The Nested Learner
            </h1>
            <p className="mx-auto max-w-2xl text-base text-slate-300">
              Teach both models the same fact, clear their context, and compare who truly remembers.
              The left column proxies to a standard stateless LLM through OpenRouter, while the right
              column simulates HOPE&apos;s hierarchical memory updates with persistent storage.
            </p>
          </header>

          <FlashCardGrid cards={flashCards} />

          <div className="grid gap-6 lg:grid-cols-2">
          <ChatColumn
            title="The Amnesiac LLM"
            subtitle="A classic Transformer with no persistent memory. Clearing the chat wipes its context."
            footnote="Requires an OpenRouter API key (set OPENROUTER_API_KEY and optionally OPENROUTER_MODEL)."
            accent="linear-gradient(90deg, #f97316, #fb923c)"
            messages={amnesiacMessages}
            input={amnesiacInput}
            loading={amnesiacLoading}
            onInputChange={setAmnesiacInput}
            onSubmit={sendAmnesiac}
            onClear={clearAmnesiac}
          />

          <ChatColumn
            title="The Nested Learner"
            subtitle="A simulated HOPE module that consolidates new facts into a continuum memory file."
            footnote="Writes to data/nested-memory.json to persist self-modifications across sessions."
            accent="linear-gradient(90deg, #6366f1, #8b5cf6)"
            messages={nestedMessages}
            input={nestedInput}
            loading={nestedLoading}
            onInputChange={setNestedInput}
            onSubmit={sendNested}
            onClear={clearNested}
          />
          </div>
        </div>
      </div>
    </div>
  );
}

function createMeta(event: MemoryEvent) {
  if (!event) {
    return undefined;
  }

  if (event.type === "stored" && event.subject) {
    return `Nested update: ${event.subject} committed to long-term memory.`;
  }

  if (event.type === "retrieved" && event.subject) {
    return `Nested recall: ${event.subject} retrieved from persistent memory.`;
  }

  return undefined;
}

function FlashCardGrid({ cards }: { cards: FlashCard[] }) {
  return (
    <section className="grid gap-4 sm:grid-cols-3">
      {cards.map((card, index) => (
        <div
          key={card.title}
          tabIndex={0}
          className="flashcard flashcard-container group relative overflow-hidden rounded-3xl bg-slate-900/40 p-[1px] outline-none transition duration-500 hover:-translate-y-1 hover:shadow-2xl focus-visible:-translate-y-1 focus-visible:shadow-2xl"
        >
          <div
            className={`absolute inset-0 -z-10 animated-gradient-border bg-gradient-to-br ${card.accent} opacity-70 blur-2xl transition duration-500 group-hover:opacity-90`}
            aria-hidden="true"
          />
          <div className={`relative rounded-3xl bg-gradient-to-br ${card.accent} p-[1px]`}>
            <div className="flashcard-inner h-full rounded-[1.65rem] bg-slate-950/85">
              <div className="flashcard-face flex h-full flex-col gap-6 rounded-[1.65rem] p-6 text-left">
                <div className="flex items-center justify-between text-sm uppercase tracking-[0.3em] text-slate-300">
                  <span>{card.title}</span>
                  <span className="text-xs">0{index + 1}</span>
                </div>
                <p className="text-xl font-semibold text-slate-50">{card.front}</p>
                <p className="mt-auto text-xs text-slate-400">Hover or focus to reveal the strategy.</p>
              </div>
              <div className="flashcard-face flashcard-back flex h-full flex-col justify-between rounded-[1.65rem] bg-slate-950/90 p-6 text-left">
                <p className="text-base font-semibold text-slate-100">{card.back}</p>
                <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Nested Learning Tip</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
