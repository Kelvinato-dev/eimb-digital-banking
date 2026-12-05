
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/services/auth.service";
import { supabase } from "@/lib/supabase";
import type {
  Transaction,
  TxnStatus,
  TxnType,
} from "@/domain/types";
import {
  PageHeader,
  Panel,
} from "@/components/eimb/primitives";
import { TxnExplorer } from "@/components/eimb/transactions";

export const Route = createFileRoute("/_customer/transactions")({
  head: () => ({
    meta: [{ title: "Activity — EIMB" }],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    async function loadTransactions() {
      setLoading(true);
      setError("");

      try {
        const { data, error: queryError } = await supabase
          .from("transactions")
          .select(
            "id,reference,account_id,user_id,direction,type,amount_cents,status,description,counterparty,counterparty_account,balance_after_cents,metadata,created_at"
          )
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false })
          .limit(200);

        if (queryError) throw queryError;

        const mapped: Transaction[] = (data ?? []).map((txn) => ({
          id: txn.id,
          reference: txn.reference,
          accountId: txn.account_id,
          userId: txn.user_id,
          direction: txn.direction as Transaction["direction"],
          type: txn.type as TxnType,
          amount: Number(txn.amount_cents),
          status: txn.status as TxnStatus,
          description: txn.description,
          counterparty: txn.counterparty ?? undefined,
          counterpartyAccount: txn.counterparty_account ?? undefined,
          createdAt: txn.created_at,
          balanceAfter:
            txn.balance_after_cents == null
              ? undefined
              : Number(txn.balance_after_cents),
          meta: (txn.metadata ?? {}) as Record<string, string>,
        }));

        if (active) setTransactions(mapped);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your transaction history."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadTransactions();

    return () => {
      active = false;
    };
  }, [user?.id]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity"
        description="View your account transactions and payment history."
      />

      <Panel title="Transaction history">
        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading transactions...
          </div>
        ) : error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : (
          <TxnExplorer list={transactions} />
        )}
      </Panel>
    </div>
  );
}
