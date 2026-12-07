
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CreditCard,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  Snowflake,
} from "lucide-react";

import { useAuth } from "@/services/auth.service";
import { cardService } from "@/services/card.service";
import type { CardStatus, VirtualCard } from "@/domain/types";
import { VirtualCardVisual } from "@/components/eimb/VirtualCardVisual";
import { PageHeader, Panel } from "@/components/eimb/primitives";

export const Route = createFileRoute("/_customer/cards")({
  head: () => ({ meta: [{ title: "My Cards — EIMB" }] }),
  component: CardsPage,
});

function CardsPage() {
  const { user } = useAuth();

  const [cards, setCards] = useState<VirtualCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyCardId, setBusyCardId] = useState<string | null>(null);

  useEffect(() => {
    const currentUserId = user?.id;

    if (!currentUserId) {
      setCards([]);
      setLoading(false);
      return;
    }

    let active = true;

    async function loadCards() {
      setLoading(true);
      setError("");

      try {
        const result = await cardService.forUser(currentUserId!);

        if (!active) return;

        if (!result.ok) {
          setError(result.error);
        } else {
          setCards(result.data);
        }
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your virtual cards."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCards();

    return () => {
      active = false;
    };
  }, [user?.id]);

  async function handleCardStatus(
    card: VirtualCard,
    status: Exclude<CardStatus, "blocked">
  ) {
    const currentUserId = user?.id;

    if (!currentUserId || busyCardId) return;

    setError("");
    setSuccess("");
    setBusyCardId(card.id);

    try {
      const result = await cardService.setStatus(
        currentUserId,
        card.id,
        status
      );

      if (!result.ok) {
        throw new Error(result.error);
      }

      setCards((current) =>
        current.map((item) =>
          item.id === card.id ? { ...item, status } : item
        )
      );

      setSuccess(
        status === "frozen"
          ? "Your card has been frozen successfully."
          : "Your card has been reactivated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update card status."
      );
    } finally {
      setBusyCardId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Cards"
        description="View and manage your EIMB virtual cards."
      />

      <Panel>
        <div className="flex items-center gap-3">
          <CreditCard className="h-8 w-8 text-primary" />

          <div>
            <p className="text-sm text-muted-foreground">
              Total Virtual Cards
            </p>

            <p className="text-2xl font-bold">{cards.length}</p>
          </div>
        </div>
      </Panel>

      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-500/10 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading your cards...
        </div>
      ) : cards.length === 0 ? (
        <Panel>
          <div className="flex flex-col items-center py-10 text-center">
            <CreditCard className="mb-4 h-12 w-12 text-muted-foreground" />

            <h2 className="font-semibold">No Virtual Cards Yet</h2>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              You don't have a virtual card associated with your account yet.
              Contact customer support for assistance.
            </p>
          </div>
        </Panel>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {cards.map((card) => {
            const busy = busyCardId === card.id;
            const blocked = card.status === "blocked";
            const frozen = card.status === "frozen";

            return (
              <Panel key={card.id}>
                <div className="space-y-5">
                  <VirtualCardVisual card={card} />

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Card Status
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        {blocked ? (
                          <ShieldAlert className="h-4 w-4 text-destructive" />
                        ) : frozen ? (
                          <Snowflake className="h-4 w-4 text-blue-500" />
                        ) : (
                          <ShieldCheck className="h-4 w-4 text-green-600" />
                        )}

                        <span className="text-sm font-semibold capitalize">
                          {card.status}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs text-muted-foreground">
                      {card.network}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t pt-4">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Card Number
                      </p>

                      <p className="font-mono text-sm">
                        •••• •••• •••• {card.last4}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Expiry Date
                      </p>

                      <p className="text-sm font-medium">
                        {card.expiry}
                      </p>
                    </div>
                  </div>

                  {blocked ? (
                    <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                      This card has been blocked. Contact customer support
                      for assistance.
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || busyCardId !== null}
                      onClick={() =>
                        void handleCardStatus(
                          card,
                          frozen ? "active" : "frozen"
                        )
                      }
                      className={`w-full rounded-lg border px-4 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        frozen
                          ? "border-green-600 text-green-700 hover:bg-green-500/10"
                          : "border-destructive text-destructive hover:bg-destructive/10"
                      }`}
                    >
                      {busy ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Updating Card...
                        </span>
                      ) : frozen ? (
                        "Unfreeze Card"
                      ) : (
                        "Freeze Card"
                      )}
                    </button>
                  )}
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
