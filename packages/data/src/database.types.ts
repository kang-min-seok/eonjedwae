// Supabase DB 스키마 타입(테이블·RPC 인자/반환). supabase-js 클라이언트의 제네릭으로 쓴다.
// `pnpm db:types`로 supabase/migrations에서 생성한 파일이다 — 직접 고치지 말고 SQL을 바꾼 뒤 다시 생성한다.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      events: {
        Row: {
          created_at: string;
          dates: string[];
          end_slot: number | null;
          id: string;
          last_date: string;
          mode: string;
          slug: string;
          start_slot: number | null;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          dates: string[];
          end_slot?: number | null;
          id?: string;
          last_date: string;
          mode: string;
          slug: string;
          start_slot?: number | null;
          title: string;
        };
        Update: {
          created_at?: string;
          dates?: string[];
          end_slot?: number | null;
          id?: string;
          last_date?: string;
          mode?: string;
          slug?: string;
          start_slot?: number | null;
          title?: string;
        };
        Relationships: [];
      };
      feedback: {
        Row: {
          created_at: string;
          event_slug: string | null;
          id: string;
          message: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          event_slug?: string | null;
          id?: string;
          message: string;
        };
        Update: {
          created_at?: string;
          event_slug?: string | null;
          id?: string;
          message?: string;
        };
        Relationships: [];
      };
      responses: {
        Row: {
          created_at: string;
          edit_token_hash: string;
          event_id: string;
          id: string;
          name: string;
          slots: number[];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          edit_token_hash: string;
          event_id: string;
          id?: string;
          name: string;
          slots?: number[];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          edit_token_hash?: string;
          event_id?: string;
          id?: string;
          name?: string;
          slots?: number[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'responses_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      claim_response: {
        Args: { p_name: string; p_slug: string };
        Returns: {
          name: string;
          response_id: string;
          slots: number[];
          token: string;
          updated_at: string;
        }[];
      };
      create_event: {
        Args: {
          p_dates: string[];
          p_end_slot?: number;
          p_mode: string;
          p_start_slot?: number;
          p_title: string;
        };
        Returns: string;
      };
      get_event: { Args: { p_slug: string }; Returns: Json };
      join_event: {
        Args: { p_name: string; p_slug: string };
        Returns: {
          name: string;
          response_id: string;
          slots: number[];
          token: string;
          updated_at: string;
        }[];
      };
      save_slots: {
        Args: { p_response_id: string; p_slots: number[]; p_token: string };
        Returns: string;
      };
      send_feedback: { Args: { p_event_slug?: string; p_message: string }; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
