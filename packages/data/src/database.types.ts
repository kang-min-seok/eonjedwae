// Supabase DB 스키마 타입(테이블·RPC 인자/반환). supabase-js 클라이언트의 제네릭으로 쓴다.
// 지금은 계약을 `supabase gen types` 출력 모양으로 손으로 옮긴 스텁이고, 서버 S5에서 `pnpm db:types` 생성 결과로 통째로 교체한다.
// 서버(SQL)보다 먼저 프론트가 같은 타입으로 개발하고, 생성 파일로 바꿨을 때 어긋난 곳이 타입 에러로 드러나게 하려는 것이다.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '13.0.5';
  };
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
          response_id: string;
          token: string;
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
      join_event: {
        Args: { p_name: string; p_slug: string };
        Returns: {
          response_id: string;
          token: string;
        }[];
      };
      save_slots: {
        Args: { p_response_id: string; p_slots: number[]; p_token: string };
        Returns: string;
      };
      send_feedback: {
        Args: { p_event_slug?: string; p_message: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database['public'];

export type Tables<T extends keyof DefaultSchema['Tables']> = DefaultSchema['Tables'][T]['Row'];
export type TablesInsert<T extends keyof DefaultSchema['Tables']> =
  DefaultSchema['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof DefaultSchema['Tables']> =
  DefaultSchema['Tables'][T]['Update'];
export type FunctionArgs<T extends keyof DefaultSchema['Functions']> =
  DefaultSchema['Functions'][T]['Args'];
export type FunctionReturns<T extends keyof DefaultSchema['Functions']> =
  DefaultSchema['Functions'][T]['Returns'];
