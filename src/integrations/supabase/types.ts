export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      assets: {
        Row: {
          base_asset: string
          category: string
          change_24h: number
          created_at: string
          funding_rate: number
          instrument_type: string
          is_tradable: boolean
          market_cap: number
          name: string
          price: number
          quote_asset: string
          symbol: string
          updated_at: string
          volume_24h: number
        }
        ComputedFields: never
        Insert: {
          base_asset: string
          category: string
          change_24h?: number
          created_at?: string
          funding_rate?: number
          instrument_type: string
          is_tradable?: boolean
          market_cap?: number
          name: string
          price: number
          quote_asset?: string
          symbol: string
          updated_at?: string
          volume_24h?: number
        }
        Update: {
          base_asset?: string
          category?: string
          change_24h?: number
          created_at?: string
          funding_rate?: number
          instrument_type?: string
          is_tradable?: boolean
          market_cap?: number
          name?: string
          price?: number
          quote_asset?: string
          symbol?: string
          updated_at?: string
          volume_24h?: number
        }
        Relationships: []
      }
      balances: {
        Row: {
          available: number
          currency: string
          id: string
          initial_balance: number
          portfolio_id: string
          reserved: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available?: number
          currency?: string
          id?: string
          initial_balance?: number
          portfolio_id: string
          reserved?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          available?: number
          currency?: string
          id?: string
          initial_balance?: number
          portfolio_id?: string
          reserved?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "balances_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: true
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balances_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kyven_wallet_audit_logs: {
        Row: {
          action: string
          actor_user_id: string
          address: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          network: string | null
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id: string
          address?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          network?: string | null
          wallet_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string
          address?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          network?: string | null
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kyven_wallet_audit_logs_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "kyven_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      kyven_wallets: {
        Row: {
          address: string
          asset: string
          created_at: string
          encrypted_private_key: string
          encryption_iv: string
          id: string
          key_format: string
          last_key_accessed_at: string | null
          network: string
          rotated_at: string | null
          status: string
          user_email: string | null
          user_id: string
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          asset: string
          created_at?: string
          encrypted_private_key: string
          encryption_iv: string
          id?: string
          key_format: string
          last_key_accessed_at?: string | null
          network: string
          rotated_at?: string | null
          status?: string
          user_email?: string | null
          user_id: string
          user_name?: string | null
        }
        Update: {
          address?: string
          asset?: string
          created_at?: string
          encrypted_private_key?: string
          encryption_iv?: string
          id?: string
          key_format?: string
          last_key_accessed_at?: string | null
          network?: string
          rotated_at?: string | null
          status?: string
          user_email?: string | null
          user_id?: string
          user_name?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          asset_symbol: string
          created_at: string
          fee: number
          filled_price: number | null
          id: string
          leverage: number
          limit_price: number | null
          notional: number
          order_type: string
          quantity: number
          side: string
          status: string
          stop_loss: number | null
          take_profit: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_symbol: string
          created_at?: string
          fee?: number
          filled_price?: number | null
          id?: string
          leverage?: number
          limit_price?: number | null
          notional: number
          order_type: string
          quantity: number
          side: string
          status: string
          stop_loss?: number | null
          take_profit?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          asset_symbol?: string
          created_at?: string
          fee?: number
          filled_price?: number | null
          id?: string
          leverage?: number
          limit_price?: number | null
          notional?: number
          order_type?: string
          quantity?: number
          side?: string
          status?: string
          stop_loss?: number | null
          take_profit?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_asset_symbol_fkey"
            columns: ["asset_symbol"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["symbol"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolios: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolios_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      positions: {
        Row: {
          asset_symbol: string
          close_price: number | null
          closed_at: string | null
          entry_price: number
          id: string
          leverage: number
          margin: number
          mark_price: number
          opened_at: string
          quantity: number
          realized_pnl: number
          side: string
          status: string
          stop_loss: number | null
          take_profit: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_symbol: string
          close_price?: number | null
          closed_at?: string | null
          entry_price: number
          id?: string
          leverage?: number
          margin: number
          mark_price: number
          opened_at?: string
          quantity: number
          realized_pnl?: number
          side: string
          status?: string
          stop_loss?: number | null
          take_profit?: number | null
          user_id: string
        }
        Update: {
          asset_symbol?: string
          close_price?: number | null
          closed_at?: string | null
          entry_price?: number
          id?: string
          leverage?: number
          margin?: number
          mark_price?: number
          opened_at?: string
          quantity?: number
          realized_pnl?: number
          side?: string
          status?: string
          stop_loss?: number | null
          take_profit?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "positions_asset_symbol_fkey"
            columns: ["asset_symbol"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["symbol"]
          },
          {
            foreignKeyName: "positions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      price_history: {
        Row: {
          asset_symbol: string
          candle_time: string
          close: number
          high: number
          id: number
          low: number
          open: number
          timeframe: string
          volume: number
        }
        ComputedFields: never
        Insert: {
          asset_symbol: string
          candle_time: string
          close: number
          high: number
          id?: number
          low: number
          open: number
          timeframe: string
          volume?: number
        }
        Update: {
          asset_symbol?: string
          candle_time?: string
          close?: number
          high?: number
          id?: number
          low?: number
          open?: number
          timeframe?: string
          volume?: number
        }
        Relationships: [
          {
            foreignKeyName: "price_history_asset_symbol_fkey"
            columns: ["asset_symbol"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["symbol"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          email: string | null
          id: string
          preferences: NonNullable<Json>
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          email?: string | null
          id: string
          preferences?: NonNullable<Json>
          updated_at?: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          preferences?: NonNullable<Json>
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      strategies: {
        Row: {
          asset_symbol: string | null
          created_at: string
          description: string
          id: string
          leverage: number
          name: string
          position_size: number
          side: string
          status: string
          stop_loss: number | null
          take_profit: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_symbol?: string | null
          created_at?: string
          description?: string
          id?: string
          leverage?: number
          name: string
          position_size?: number
          side?: string
          status?: string
          stop_loss?: number | null
          take_profit?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          asset_symbol?: string | null
          created_at?: string
          description?: string
          id?: string
          leverage?: number
          name?: string
          position_size?: number
          side?: string
          status?: string
          stop_loss?: number | null
          take_profit?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "strategies_asset_symbol_fkey"
            columns: ["asset_symbol"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["symbol"]
          },
          {
            foreignKeyName: "strategies_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      strategy_conditions: {
        Row: {
          condition_type: string
          created_at: string
          id: string
          metric: string
          operator: string
          strategy_id: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          condition_type: string
          created_at?: string
          id?: string
          metric: string
          operator: string
          strategy_id: string
          user_id: string
          value: number
        }
        Update: {
          condition_type?: string
          created_at?: string
          id?: string
          metric?: string
          operator?: string
          strategy_id?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "strategy_conditions_strategy_id_fkey"
            columns: ["strategy_id"]
            isOneToOne: false
            referencedRelation: "strategies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "strategy_conditions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trades: {
        Row: {
          action: string
          asset_symbol: string
          created_at: string
          fee: number
          id: string
          notional: number
          order_id: string | null
          position_id: string
          price: number
          quantity: number
          realized_pnl: number
          side: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          asset_symbol: string
          created_at?: string
          fee?: number
          id?: string
          notional: number
          order_id?: string | null
          position_id: string
          price: number
          quantity: number
          realized_pnl?: number
          side: string
          user_id: string
        }
        Update: {
          action?: string
          asset_symbol?: string
          created_at?: string
          fee?: number
          id?: string
          notional?: number
          order_id?: string | null
          position_id?: string
          price?: number
          quantity?: number
          realized_pnl?: number
          side?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trades_asset_symbol_fkey"
            columns: ["asset_symbol"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["symbol"]
          },
          {
            foreignKeyName: "trades_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "positions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      watchlists: {
        Row: {
          asset_symbol: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_symbol: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          asset_symbol?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlists_asset_symbol_fkey"
            columns: ["asset_symbol"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["symbol"]
          },
          {
            foreignKeyName: "watchlists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      paper_cancel_order: {
        Args: { p_order_id: string; p_user_id: string }
        Returns: Json
      }
      paper_close_position: {
        Args: { p_position_id: string; p_user_id: string }
        Returns: Json
      }
      paper_place_order: {
        Args: {
          p_asset_symbol: string
          p_leverage?: number
          p_limit_price?: number
          p_notional: number
          p_order_type: string
          p_side: string
          p_stop_loss?: number
          p_take_profit?: number
          p_user_id: string
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
