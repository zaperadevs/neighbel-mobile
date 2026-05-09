import type { SupabaseClient } from "@supabase/supabase-js";

export function selectLastOpenedThreadId(client: SupabaseClient, userId: string) {
  return client.from("user_message_state").select("last_opened_thread_id").eq("user_id", userId).maybeSingle();
}

export function rpcSetLastOpenedThread(client: SupabaseClient, threadId: string) {
  return client.rpc("set_last_opened_thread", { p_thread_id: threadId });
}
