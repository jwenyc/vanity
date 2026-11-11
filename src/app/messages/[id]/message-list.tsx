"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/lib/supabase/types";
import { LocalDateTime } from "@/components/local-time";

export function MessageList({
  threadId,
  currentUserId,
  initialMessages,
}: {
  threadId: string;
  currentUserId: string;
  initialMessages: Message[];
}) {
  // initialMessages is the source of truth from the server (it updates
  // whenever you send a message yourself, via revalidatePath). liveMessages
  // holds anything that's arrived over Realtime since the last server
  // render — e.g. a reply from the other person while you're just sitting
  // on this page.
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Reset the "live" overlay when the server sends a fresh snapshot, so a
  // message never renders twice. Adjusting state during render (rather than
  // in an Effect) is the pattern React recommends for "reset state when a
  // prop changes" — see https://react.dev/learn/you-might-not-need-an-effect.
  const [prevInitialMessages, setPrevInitialMessages] = useState(initialMessages);
  if (initialMessages !== prevInitialMessages) {
    setPrevInitialMessages(initialMessages);
    setLiveMessages([]);
  }

  const allMessages = [...initialMessages, ...liveMessages];

  // Refs are for values a callback outside of render needs read access to —
  // never mutated during render itself, only kept in sync afterwards here.
  const knownIds = useRef(new Set<string>());
  useEffect(() => {
    knownIds.current = new Set(allMessages.map((m) => m.id));
  });

  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let cancelled = false;

    // Realtime's authorization check runs against whatever token was last
    // handed to the realtime socket via setAuth(). That normally happens
    // automatically off an auth-state-change event, but on a fresh page
    // load the channel can finish joining before that event has fired —
    // it reports "subscribed" but RLS then silently treats it as
    // unauthenticated. Fetching the session and calling setAuth() first
    // avoids the race.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled || !session) return;
      supabase.realtime.setAuth(session.access_token);

      channel = supabase
        .channel(`messages:${threadId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `thread_id=eq.${threadId}`,
          },
          (payload) => {
            const incoming = payload.new as Message;
            if (knownIds.current.has(incoming.id)) return;
            knownIds.current.add(incoming.id);
            setLiveMessages((prev) => [...prev, incoming]);
          },
        )
        .subscribe();
    });

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [threadId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages.length]);

  if (allMessages.length === 0) {
    return <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">Say hello — no messages yet.</p>;
  }

  return (
    <>
      {allMessages.map((message) => {
        const isMine = message.sender_id === currentUserId;
        return (
          <div key={message.id} className={`flex flex-col gap-1 ${isMine ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                isMine
                  ? "bg-accent-600 text-white"
                  : "bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50"
              }`}
            >
              {message.body}
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400"><LocalDateTime iso={message.created_at} /></span>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </>
  );
}
