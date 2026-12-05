
import type { CardStatus, VirtualCard, Result } from "@/domain/types";
import { supabase } from "@/lib/supabase";

type CardRow = {
  id: string;
  user_id: string;
  cardholder_name: string;
  last_four: string;
  status: CardStatus;
  expiry_month: number;
  expiry_year: number;
};

function mapCard(row: CardRow): VirtualCard {
  return {
    id: row.id,
    userId: row.user_id,
    accountId: "",
    holderName: row.cardholder_name,
    last4: row.last_four,
    expiry: `${String(row.expiry_month).padStart(2, "0")}/${String(row.expiry_year).slice(-2)}`,
    status: row.status,
    network: "EIMB Demo",
  };
}

export const cardService = {
  async forUser(userId: string): Promise<Result<VirtualCard[]>> {
    const { data, error } = await supabase
      .from("cards")
      .select("id, user_id, cardholder_name, last_four, status, expiry_month, expiry_year")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      data: (data ?? []).map((row) => mapCard(row as CardRow)),
    };
  },

  async setStatus(
    userId: string,
    cardId: string,
    status: Exclude<CardStatus, "blocked">
  ): Promise<Result> {
    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user || user.id !== userId) {
      return { ok: false, error: "Authentication required." };
    }

    const { error } = await supabase.rpc("set_card_status", {
      p_card_id: cardId,
      p_status: status,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, data: undefined };
  },
};
