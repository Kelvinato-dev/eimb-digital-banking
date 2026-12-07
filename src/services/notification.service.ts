import { supabase } from "@/lib/supabase";

export type CustomerNotification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  kind: string;
  read: boolean;
  createdAt: string;
};

export const notificationService = {
  async forUser(userId: string): Promise<CustomerNotification[]> {
    const { data, error } = await supabase
      .from("notifications")
      .select("id,user_id,title,body,kind,is_read,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data ?? []).map((item) => ({
      id: item.id,
      userId: item.user_id,
      title: item.title,
      body: item.body,
      kind: item.kind,
      read: item.is_read,
      createdAt: item.created_at,
    }));
  },

  async unreadCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) throw error;

    return count ?? 0;
  },

  async markRead(userId: string, id: string, read = true): Promise<void> {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: read })
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  },

  async markAllRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) throw error;
  },
};