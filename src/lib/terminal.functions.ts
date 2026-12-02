import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import type { AccountSnapshot, PaperExecutionResult } from "@/lib/trading/types";

const orderInputSchema = z
  .object({
    assetSymbol: z.string().min(1).max(24),
    side: z.enum(["buy", "sell"]),
    orderType: z.enum(["market", "limit"]),
    notional: z.number().finite().positive().max(1_000_000_000),
    limitPrice: z.number().finite().positive().nullable().optional(),
    leverage: z.number().finite().min(1).max(20),
    stopLoss: z.number().finite().positive().nullable().optional(),
    takeProfit: z.number().finite().positive().nullable().optional(),
  })
  .strict();

const idInputSchema = z.object({ id: z.string().uuid() }).strict();

export const getTerminalSnapshot = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AccountSnapshot> => {
    const { supabase, userId } = context;
    const [profile, portfolio, balance, positions, orders, trades, watchlist, strategies, conditions, notifications] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("portfolios").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("balances").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("positions").select("*").eq("user_id", userId).order("opened_at", { ascending: false }).limit(100),
        supabase.from("orders").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
        supabase.from("trades").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
        supabase.from("watchlists").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
        supabase.from("strategies").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
        supabase.from("strategy_conditions").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(200),
        supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
      ]);

    if (
      profile.error || portfolio.error || balance.error || positions.error || orders.error || trades.error ||
      watchlist.error || strategies.error || conditions.error || notifications.error
    ) {
      throw new Error("Your demo account could not be loaded.");
    }

    return {
      profile: profile.data,
      portfolio: portfolio.data,
      balance: balance.data,
      positions: positions.data ?? [],
      orders: orders.data ?? [],
      trades: trades.data ?? [],
      watchlist: watchlist.data ?? [],
      strategies: strategies.data ?? [],
      strategyConditions: conditions.data ?? [],
      notifications: notifications.data ?? [],
    };
  });

export const placePaperOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => orderInputSchema.parse(input))
  .handler(async ({ data, context }): Promise<PaperExecutionResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("paper_place_order", {
      p_user_id: context.userId,
      p_asset_symbol: data.assetSymbol,
      p_side: data.side,
      p_order_type: data.orderType,
      p_notional: data.notional,
      ...(data.limitPrice != null ? { p_limit_price: data.limitPrice } : {}),
      p_leverage: data.leverage,
      ...(data.stopLoss != null ? { p_stop_loss: data.stopLoss } : {}),
      ...(data.takeProfit != null ? { p_take_profit: data.takeProfit } : {}),
    });

    if (error) throw new Error(friendlyTradeError(error.message));
    return parseExecutionResult(result);
  });

export const closePaperPosition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ data, context }): Promise<PaperExecutionResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("paper_close_position", {
      p_user_id: context.userId,
      p_position_id: data.id,
    });

    if (error) throw new Error(friendlyTradeError(error.message));
    return parseExecutionResult(result);
  });

export const cancelPaperOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ data, context }): Promise<PaperExecutionResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("paper_cancel_order", {
      p_user_id: context.userId,
      p_order_id: data.id,
    });

    if (error) throw new Error(friendlyTradeError(error.message));
    return parseExecutionResult(result);
  });

function parseExecutionResult(value: Json): PaperExecutionResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The paper-trading response was invalid.");
  }

  const statusValue = value["status"];
  if (statusValue !== "filled" && statusValue !== "pending" && statusValue !== "closed" && statusValue !== "canceled") {
    throw new Error("The paper-trading response was invalid.");
  }

  const result: PaperExecutionResult = { status: statusValue };
  const orderId = value["order_id"];
  const positionId = value["position_id"];
  const price = value["price"];
  const quantity = value["quantity"];
  const fee = value["fee"];
  const margin = value["margin"];
  const realizedPnl = value["realized_pnl"];

  if (typeof orderId === "string") result.order_id = orderId;
  if (typeof positionId === "string") result.position_id = positionId;
  if (typeof price === "number") result.price = price;
  if (typeof quantity === "number") result.quantity = quantity;
  if (typeof fee === "number") result.fee = fee;
  if (typeof margin === "number") result.margin = margin;
  if (typeof realizedPnl === "number") result.realized_pnl = realizedPnl;
  return result;
}

function friendlyTradeError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("not enough available")) return "Not enough available demo balance for this order.";
  if (normalized.includes("spot buys") || normalized.includes("spot")) return "Spot markets only support 1× buys; close an open holding to sell.";
  if (normalized.includes("leverage")) return "Choose leverage between 1× and 20×.";
  if (normalized.includes("limit price")) return "Enter a valid limit price.";
  if (normalized.includes("long stop") || normalized.includes("short stop") || normalized.includes("risk prices")) {
    return "Check that stop loss and take profit are on the correct side of the current price.";
  }
  if (normalized.includes("position not found")) return "That open position is no longer available.";
  if (normalized.includes("pending order not found")) return "That pending order is no longer available.";
  if (normalized.includes("market is unavailable") || normalized.includes("market price is unavailable")) {
    return "This market is temporarily unavailable.";
  }
  console.error("Paper trading request rejected", message);
  return "This demo trade could not be completed. Check the order details and try again.";
}