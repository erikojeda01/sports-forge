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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      alerts: {
        Row: {
          alert_key: string
          away_team: string | null
          bet_id: string | null
          confidence: string | null
          created_at: string | null
          edge_pct: number
          game_id: string
          home_team: string | null
          id: string
          implied_pct: number | null
          market: string | null
          model_pct: number | null
          moneyline: number | null
          notes: string | null
          recommendation: string | null
          side: string
          sport: string | null
          sport_key: string | null
          status: string | null
          team: string
          tier: string
          viewed_at: string | null
          // Grading columns
          result: string | null
          final_score: string | null
          graded_at: string | null
          // 4-System scoring columns
          systems: string[] | null
          best_system_score: number | null
          best_system_tier: string | null
          best_system_stars: number | null
          system_count: number | null
          system_scores: Json | null
        }
        Insert: {
          alert_key: string
          away_team?: string | null
          bet_id?: string | null
          confidence?: string | null
          created_at?: string | null
          edge_pct: number
          game_id: string
          home_team?: string | null
          id?: string
          implied_pct?: number | null
          market?: string | null
          model_pct?: number | null
          moneyline?: number | null
          notes?: string | null
          recommendation?: string | null
          side: string
          sport?: string | null
          sport_key?: string | null
          status?: string | null
          team: string
          tier: string
          viewed_at?: string | null
          result?: string | null
          final_score?: string | null
          graded_at?: string | null
          systems?: string[] | null
          best_system_score?: number | null
          best_system_tier?: string | null
          best_system_stars?: number | null
          system_count?: number | null
          system_scores?: Json | null
        }
        Update: {
          alert_key?: string
          away_team?: string | null
          bet_id?: string | null
          confidence?: string | null
          created_at?: string | null
          edge_pct?: number
          game_id?: string
          home_team?: string | null
          id?: string
          implied_pct?: number | null
          market?: string | null
          model_pct?: number | null
          moneyline?: number | null
          notes?: string | null
          recommendation?: string | null
          side?: string
          sport?: string | null
          sport_key?: string | null
          status?: string | null
          team?: string
          tier?: string
          viewed_at?: string | null
          result?: string | null
          final_score?: string | null
          graded_at?: string | null
          systems?: string[] | null
          best_system_score?: number | null
          best_system_tier?: string | null
          best_system_stars?: number | null
          system_count?: number | null
          system_scores?: Json | null
        }
        Relationships: []
      }
      bankroll_settings: {
        Row: {
          created_at: string
          current_bankroll: number
          id: string
          max_units_per_bet: number
          max_units_per_day: number
          risk_override: boolean
          starting_bankroll: number
          unit_size: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_bankroll?: number
          id?: string
          max_units_per_bet?: number
          max_units_per_day?: number
          risk_override?: boolean
          starting_bankroll?: number
          unit_size?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_bankroll?: number
          id?: string
          max_units_per_bet?: number
          max_units_per_day?: number
          risk_override?: boolean
          starting_bankroll?: number
          unit_size?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      games: {
        Row: {
          away_team: string | null
          game_time: string | null
          home_team: string | null
          id: number | null
          props_tracked: number | null
          sport: string | null
          status: string | null
        }
        Insert: {
          away_team?: string | null
          game_time?: string | null
          home_team?: string | null
          id?: number | null
          props_tracked?: number | null
          sport?: string | null
          status?: string | null
        }
        Update: {
          away_team?: string | null
          game_time?: string | null
          home_team?: string | null
          id?: number | null
          props_tracked?: number | null
          sport?: string | null
          status?: string | null
        }
        Relationships: []
      }
      line_discrepancies: {
        Row: {
          best_over_book: string | null
          best_over_line: number | null
          best_under_book: string | null
          best_under_line: number | null
          consensus_line: number | null
          id: number | null
          market: string | null
          movement: string | null
          player_name: string | null
          sport: string | null
        }
        Insert: {
          best_over_book?: string | null
          best_over_line?: number | null
          best_under_book?: string | null
          best_under_line?: number | null
          consensus_line?: number | null
          id?: number | null
          market?: string | null
          movement?: string | null
          player_name?: string | null
          sport?: string | null
        }
        Update: {
          best_over_book?: string | null
          best_over_line?: number | null
          best_under_book?: string | null
          best_under_line?: number | null
          consensus_line?: number | null
          id?: number | null
          market?: string | null
          movement?: string | null
          player_name?: string | null
          sport?: string | null
        }
        Relationships: []
      }
      odds_snapshots: {
        Row: {
          away_team: string | null
          bookmaker: string | null
          captured_at: string | null
          commence_time: string | null
          created_at: string | null
          game_id: string | null
          home_team: string | null
          id: string
          market: string | null
          moneyline_away: number | null
          moneyline_home: number | null
          sport: string | null
          sports_key: string
          spread_away: number | null
          spread_home: number | null
        }
        Insert: {
          away_team?: string | null
          bookmaker?: string | null
          captured_at?: string | null
          commence_time?: string | null
          created_at?: string | null
          game_id?: string | null
          home_team?: string | null
          id?: string
          market?: string | null
          moneyline_away?: number | null
          moneyline_home?: number | null
          sport?: string | null
          sports_key: string
          spread_away?: number | null
          spread_home?: number | null
        }
        Update: {
          away_team?: string | null
          bookmaker?: string | null
          captured_at?: string | null
          commence_time?: string | null
          created_at?: string | null
          game_id?: string | null
          home_team?: string | null
          id?: string
          market?: string | null
          moneyline_away?: number | null
          moneyline_home?: number | null
          sport?: string | null
          sports_key?: string
          spread_away?: number | null
          spread_home?: number | null
        }
        Relationships: []
      }
      performance_snapshots: {
        Row: {
          bankroll: number | null
          clv: number | null
          id: number | null
          snapshot_date: string | null
          units_won: number | null
          user_id: string | null
          win_rate: number | null
        }
        Insert: {
          bankroll?: number | null
          clv?: number | null
          id?: number | null
          snapshot_date?: string | null
          units_won?: number | null
          user_id?: string | null
          win_rate?: number | null
        }
        Update: {
          bankroll?: number | null
          clv?: number | null
          id?: number | null
          snapshot_date?: string | null
          units_won?: number | null
          user_id?: string | null
          win_rate?: number | null
        }
        Relationships: []
      }
      plays: {
        Row: {
          book: string | null
          confidence_score: number | null
          edge_percent: number | null
          id: number | null
          is_active: boolean | null
          is_top_play: boolean | null
          line: number | null
          market: string | null
          odds: number | null
          player_name: string | null
          reasoning: string | null
          side: string | null
          sport: string | null
          team: string | null
        }
        Insert: {
          book?: string | null
          confidence_score?: number | null
          edge_percent?: number | null
          id?: number | null
          is_active?: boolean | null
          is_top_play?: boolean | null
          line?: number | null
          market?: string | null
          odds?: number | null
          player_name?: string | null
          reasoning?: string | null
          side?: string | null
          sport?: string | null
          team?: string | null
        }
        Update: {
          book?: string | null
          confidence_score?: number | null
          edge_percent?: number | null
          id?: number | null
          is_active?: boolean | null
          is_top_play?: boolean | null
          line?: number | null
          market?: string | null
          odds?: number | null
          player_name?: string | null
          reasoning?: string | null
          side?: string | null
          sport?: string | null
          team?: string | null
        }
        Relationships: []
      }
      user_bets: {
        Row: {
          closing_line: number | null
          clv: number | null
          clv_quality: string | null
          created_at: string | null
          dollar_amount: number | null
          edge_pct: number | null
          followed_system: boolean | null
          game: string | null
          id: number | null
          implied_pct: number | null
          line: number | null
          market: string | null
          model_pct: number | null
          notes: string | null
          odds: number | null
          player_name: string | null
          profit: number | null
          rec_stake: number | null
          result: string | null
          side: string | null
          sportsbook: string | null
          stake: number | null
          team: string | null
          tier: string | null
          unit_amount: number | null
          user_id: string | null
        }
        Insert: {
          closing_line?: number | null
          clv?: number | null
          clv_quality?: string | null
          created_at?: string | null
          dollar_amount?: number | null
          edge_pct?: number | null
          followed_system?: boolean | null
          game?: string | null
          id?: number | null
          implied_pct?: number | null
          line?: number | null
          market?: string | null
          model_pct?: number | null
          notes?: string | null
          odds?: number | null
          player_name?: string | null
          profit?: number | null
          rec_stake?: number | null
          result?: string | null
          side?: string | null
          sportsbook?: string | null
          stake?: number | null
          team?: string | null
          tier?: string | null
          unit_amount?: number | null
          user_id?: string | null
        }
        Update: {
          closing_line?: number | null
          clv?: number | null
          clv_quality?: string | null
          created_at?: string | null
          dollar_amount?: number | null
          edge_pct?: number | null
          followed_system?: boolean | null
          game?: string | null
          id?: number | null
          implied_pct?: number | null
          line?: number | null
          market?: string | null
          model_pct?: number | null
          notes?: string | null
          odds?: number | null
          player_name?: string | null
          profit?: number | null
          rec_stake?: number | null
          result?: string | null
          side?: string | null
          sportsbook?: string | null
          stake?: number | null
          team?: string | null
          tier?: string | null
          unit_amount?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
