import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

export interface ThreadReadInfo {
  id: string;
  unread: boolean;
}

// Fetches just enough about each of the user's threads (id, participants,
// read timestamps, and only the single latest message) to know which ones
// have a reply from the other person since this user last opened them.
export async function getThreadReadInfo(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<ThreadReadInfo[]> {
  const { data: threads } = await supabase
    .from("message_threads")
    .select(
      "id, renter_id, host_id, renter_last_read_at, host_last_read_at, messages(sender_id, created_at)",
    )
    .order("created_at", { referencedTable: "messages", ascending: false })
    .limit(1, { referencedTable: "messages" });

  if (!threads) return [];

  return threads.map((thread) => {
    const lastMessage = thread.messages[0];
    if (!lastMessage || lastMessage.sender_id === userId) {
      return { id: thread.id, unread: false };
    }
    const lastRead =
      thread.renter_id === userId ? thread.renter_last_read_at : thread.host_last_read_at;
    const unread = !lastRead || new Date(lastMessage.created_at) > new Date(lastRead);
    return { id: thread.id, unread };
  });
}

export async function hasUnreadMessages(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<boolean> {
  const info = await getThreadReadInfo(supabase, userId);
  return info.some((t) => t.unread);
}
