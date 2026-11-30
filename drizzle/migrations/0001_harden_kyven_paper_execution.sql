CREATE INDEX IF NOT EXISTS positions_asset_symbol_idx ON public.positions (asset_symbol);
CREATE INDEX IF NOT EXISTS strategies_asset_symbol_idx ON public.strategies (asset_symbol);
CREATE INDEX IF NOT EXISTS strategy_conditions_strategy_id_idx ON public.strategy_conditions (strategy_id);
CREATE INDEX IF NOT EXISTS trades_asset_symbol_idx ON public.trades (asset_symbol);
CREATE INDEX IF NOT EXISTS trades_order_id_idx ON public.trades (order_id);
CREATE INDEX IF NOT EXISTS trades_position_id_idx ON public.trades (position_id);
CREATE INDEX IF NOT EXISTS watchlists_asset_symbol_idx ON public.watchlists (asset_symbol);

DROP FUNCTION public.paper_place_order(text, text, text, numeric, numeric, numeric, numeric, numeric);
DROP FUNCTION public.paper_close_position(uuid);
DROP FUNCTION public.paper_cancel_order(uuid);

CREATE FUNCTION public.paper_place_order(
  p_user_id uuid,
  p_asset_symbol text,
  p_side text,
  p_order_type text,
  p_notional numeric,
  p_limit_price numeric DEFAULT NULL,
  p_leverage numeric DEFAULT 1,
  p_stop_loss numeric DEFAULT NULL,
  p_take_profit numeric DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := p_user_id;
  v_asset public.assets%ROWTYPE;
  v_price numeric(20, 8);
  v_quantity numeric(24, 8);
  v_margin numeric(20, 8);
  v_fee numeric(20, 8);
  v_available numeric(20, 8);
  v_position_id uuid;
  v_order_id uuid;
  v_position_side text;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Verified account required'; END IF;
  IF p_side IS NULL OR p_side NOT IN ('buy', 'sell') THEN RAISE EXCEPTION 'Choose buy or sell'; END IF;
  IF p_order_type IS NULL OR p_order_type NOT IN ('market', 'limit') THEN RAISE EXCEPTION 'Choose market or limit'; END IF;
  IF p_notional IS NULL OR p_notional::text = 'NaN' OR p_notional <= 0 OR p_notional > 1000000000 THEN RAISE EXCEPTION 'Enter a valid order amount'; END IF;
  IF p_leverage IS NULL OR p_leverage < 1 OR p_leverage > 20 THEN RAISE EXCEPTION 'Leverage must be between 1× and 20×'; END IF;

  SELECT * INTO v_asset FROM public.assets WHERE symbol = p_asset_symbol AND is_tradable = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Market is unavailable'; END IF;
  v_price := v_asset.price;

  IF v_asset.instrument_type = 'spot' AND (p_side = 'sell' OR p_leverage <> 1) THEN
    RAISE EXCEPTION 'Spot buys use 1×; close an open holding to sell';
  END IF;
  IF v_asset.instrument_type = 'spot' AND (p_stop_loss IS NOT NULL OR p_take_profit IS NOT NULL) THEN
    RAISE EXCEPTION 'Stop loss and take profit are available for perpetuals';
  END IF;
  IF p_order_type = 'limit' AND (p_limit_price IS NULL OR p_limit_price <= 0) THEN
    RAISE EXCEPTION 'Enter a valid limit price';
  END IF;
  IF (p_stop_loss IS NOT NULL AND p_stop_loss <= 0) OR (p_take_profit IS NOT NULL AND p_take_profit <= 0) THEN
    RAISE EXCEPTION 'Risk prices must be greater than zero';
  END IF;
  IF p_side = 'buy' AND ((p_stop_loss IS NOT NULL AND p_stop_loss >= v_price) OR (p_take_profit IS NOT NULL AND p_take_profit <= v_price)) THEN
    RAISE EXCEPTION 'Long stop loss must be below price and take profit above price';
  END IF;
  IF p_side = 'sell' AND ((p_stop_loss IS NOT NULL AND p_stop_loss <= v_price) OR (p_take_profit IS NOT NULL AND p_take_profit >= v_price)) THEN
    RAISE EXCEPTION 'Short stop loss must be above price and take profit below price';
  END IF;

  v_quantity := round(p_notional / v_price, 8);
  IF p_order_type = 'limit' AND ((p_side = 'buy' AND p_limit_price < v_price) OR (p_side = 'sell' AND p_limit_price > v_price)) THEN
    INSERT INTO public.orders (user_id, asset_symbol, side, order_type, status, notional, quantity, limit_price, leverage, stop_loss, take_profit)
    VALUES (v_user_id, p_asset_symbol, p_side, 'limit', 'pending', p_notional, v_quantity, p_limit_price, p_leverage, p_stop_loss, p_take_profit)
    RETURNING id INTO v_order_id;
    RETURN jsonb_build_object('status', 'pending', 'order_id', v_order_id, 'price', v_price);
  END IF;

  v_position_side := CASE WHEN p_side = 'buy' THEN 'long' ELSE 'short' END;
  v_margin := round(p_notional / p_leverage, 8);
  v_fee := round(p_notional * 0.0006, 8);
  SELECT b.available INTO v_available FROM public.balances b WHERE b.user_id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Demo balance was not initialized'; END IF;
  IF v_available < v_margin + v_fee THEN RAISE EXCEPTION 'Not enough available demo balance'; END IF;

  UPDATE public.balances
  SET available = available - v_margin - v_fee, reserved = reserved + v_margin, updated_at = now()
  WHERE user_id = v_user_id;

  INSERT INTO public.positions (user_id, asset_symbol, side, quantity, entry_price, mark_price, leverage, margin, stop_loss, take_profit)
  VALUES (v_user_id, p_asset_symbol, v_position_side, v_quantity, v_price, v_price, p_leverage, v_margin, p_stop_loss, p_take_profit)
  RETURNING id INTO v_position_id;

  INSERT INTO public.orders (user_id, asset_symbol, side, order_type, status, notional, quantity, limit_price, filled_price, leverage, stop_loss, take_profit, fee)
  VALUES (v_user_id, p_asset_symbol, p_side, p_order_type, 'filled', p_notional, v_quantity, p_limit_price, v_price, p_leverage, p_stop_loss, p_take_profit, v_fee)
  RETURNING id INTO v_order_id;

  INSERT INTO public.trades (user_id, position_id, order_id, asset_symbol, action, side, quantity, price, notional, fee, realized_pnl)
  VALUES (v_user_id, v_position_id, v_order_id, p_asset_symbol, 'open', p_side, v_quantity, v_price, round(v_quantity * v_price, 8), v_fee, 0);

  RETURN jsonb_build_object('status', 'filled', 'order_id', v_order_id, 'position_id', v_position_id, 'price', v_price, 'quantity', v_quantity, 'fee', v_fee, 'margin', v_margin);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.paper_place_order(uuid, text, text, text, numeric, numeric, numeric, numeric, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.paper_place_order(uuid, text, text, text, numeric, numeric, numeric, numeric, numeric) TO service_role;

CREATE FUNCTION public.paper_close_position(p_user_id uuid, p_position_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := p_user_id;
  v_position public.positions%ROWTYPE;
  v_price numeric(20, 8);
  v_raw_pnl numeric(20, 8);
  v_fee numeric(20, 8);
  v_realized_pnl numeric(20, 8);
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Verified account required'; END IF;
  SELECT * INTO v_position FROM public.positions WHERE id = p_position_id AND user_id = v_user_id AND status = 'open' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Open position not found'; END IF;
  SELECT a.price INTO v_price FROM public.assets a WHERE a.symbol = v_position.asset_symbol;
  IF v_price IS NULL OR v_price <= 0 THEN RAISE EXCEPTION 'Market price is unavailable'; END IF;

  v_raw_pnl := round((v_price - v_position.entry_price) * v_position.quantity * CASE WHEN v_position.side = 'long' THEN 1 ELSE -1 END, 8);
  v_fee := round(v_position.quantity * v_price * 0.0006, 8);
  v_realized_pnl := greatest(-v_position.margin + v_fee, v_raw_pnl) - v_fee;

  UPDATE public.balances
  SET available = available + v_position.margin + v_realized_pnl,
      reserved = greatest(0, reserved - v_position.margin),
      updated_at = now()
  WHERE user_id = v_user_id;

  UPDATE public.positions
  SET status = 'closed', mark_price = v_price, close_price = v_price,
      realized_pnl = v_realized_pnl, closed_at = now()
  WHERE id = v_position.id;

  INSERT INTO public.trades (user_id, position_id, asset_symbol, action, side, quantity, price, notional, fee, realized_pnl)
  VALUES (v_user_id, v_position.id, v_position.asset_symbol, 'close', CASE WHEN v_position.side = 'long' THEN 'sell' ELSE 'buy' END,
          v_position.quantity, v_price, round(v_position.quantity * v_price, 8), v_fee, v_realized_pnl);

  RETURN jsonb_build_object('status', 'closed', 'position_id', v_position.id, 'price', v_price, 'realized_pnl', v_realized_pnl, 'fee', v_fee);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.paper_close_position(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.paper_close_position(uuid, uuid) TO service_role;

CREATE FUNCTION public.paper_cancel_order(p_user_id uuid, p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := p_user_id;
  v_order_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Verified account required'; END IF;
  UPDATE public.orders SET status = 'canceled', updated_at = now()
  WHERE id = p_order_id AND user_id = v_user_id AND status = 'pending'
  RETURNING id INTO v_order_id;
  IF v_order_id IS NULL THEN RAISE EXCEPTION 'Pending order not found'; END IF;
  RETURN jsonb_build_object('status', 'canceled', 'order_id', v_order_id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.paper_cancel_order(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.paper_cancel_order(uuid, uuid) TO service_role;