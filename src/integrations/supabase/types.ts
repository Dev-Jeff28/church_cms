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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      attendance: {
        Row: {
          checked_in_at: string
          checked_in_by: string | null
          contact_id: string
          event_id: string
          home_branch_id: string
          id: string
          method: string
        }
        Insert: {
          checked_in_at?: string
          checked_in_by?: string | null
          contact_id: string
          event_id: string
          home_branch_id: string
          id?: string
          method?: string
        }
        Update: {
          checked_in_at?: string
          checked_in_by?: string | null
          contact_id?: string
          event_id?: string
          home_branch_id?: string
          id?: string
          method?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_home_branch_id_fkey"
            columns: ["home_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          details: Json | null
          id: string
          target_user_id: string | null
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Relationships: []
      }
      branches: {
        Row: {
          address: string | null
          color: string | null
          created_at: string
          established_date: string | null
          id: string
          name: string
          organization_id: string
          parent_branch_id: string | null
          type: Database["public"]["Enums"]["branch_type"]
        }
        Insert: {
          address?: string | null
          color?: string | null
          created_at?: string
          established_date?: string | null
          id?: string
          name: string
          organization_id: string
          parent_branch_id?: string | null
          type: Database["public"]["Enums"]["branch_type"]
        }
        Update: {
          address?: string | null
          color?: string | null
          created_at?: string
          established_date?: string | null
          id?: string
          name?: string
          organization_id?: string
          parent_branch_id?: string | null
          type?: Database["public"]["Enums"]["branch_type"]
        }
        Relationships: [
          {
            foreignKeyName: "branches_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branches_parent_branch_id_fkey"
            columns: ["parent_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      care_interactions: {
        Row: {
          branch_id: string
          category: string
          contact_id: string
          created_at: string
          date: string
          id: string
          notes: string
          sensitive: boolean
          staff_contact_id: string | null
          staff_user_id: string | null
        }
        Insert: {
          branch_id: string
          category: string
          contact_id: string
          created_at?: string
          date?: string
          id?: string
          notes: string
          sensitive?: boolean
          staff_contact_id?: string | null
          staff_user_id?: string | null
        }
        Update: {
          branch_id?: string
          category?: string
          contact_id?: string
          created_at?: string
          date?: string
          id?: string
          notes?: string
          sensitive?: boolean
          staff_contact_id?: string | null
          staff_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_interactions_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_interactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_interactions_staff_contact_id_fkey"
            columns: ["staff_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_status_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          contact_id: string
          from_status: string | null
          id: string
          to_status: string
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          contact_id: string
          from_status?: string | null
          id?: string
          to_status: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          contact_id?: string
          from_status?: string | null
          id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_status_history_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          address: string | null
          contact_type: string[]
          created_at: string
          date_of_birth: string | null
          email: string | null
          first_name: string
          home_branch_id: string
          household_id: string | null
          id: string
          joined_date: string
          last_name: string
          organization_id: string
          phone: string | null
          primary_status: string | null
          tags: string[]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address?: string | null
          contact_type?: string[]
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          first_name: string
          home_branch_id: string
          household_id?: string | null
          id?: string
          joined_date?: string
          last_name: string
          organization_id: string
          phone?: string | null
          primary_status?: string | null
          tags?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          contact_type?: string[]
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          first_name?: string
          home_branch_id?: string
          household_id?: string | null
          id?: string
          joined_date?: string
          last_name?: string
          organization_id?: string
          phone?: string | null
          primary_status?: string | null
          tags?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_home_branch_id_fkey"
            columns: ["home_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      event_series: {
        Row: {
          active: boolean
          created_at: string
          default_leader_contact_id: string | null
          default_location: string | null
          id: string
          name: string
          organization_id: string
          owner_branch_id: string
          recurrence_rule: string | null
          type: Database["public"]["Enums"]["event_type"]
        }
        Insert: {
          active?: boolean
          created_at?: string
          default_leader_contact_id?: string | null
          default_location?: string | null
          id?: string
          name: string
          organization_id: string
          owner_branch_id: string
          recurrence_rule?: string | null
          type: Database["public"]["Enums"]["event_type"]
        }
        Update: {
          active?: boolean
          created_at?: string
          default_leader_contact_id?: string | null
          default_location?: string | null
          id?: string
          name?: string
          organization_id?: string
          owner_branch_id?: string
          recurrence_rule?: string | null
          type?: Database["public"]["Enums"]["event_type"]
        }
        Relationships: [
          {
            foreignKeyName: "event_series_default_leader_contact_id_fkey"
            columns: ["default_leader_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_series_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_series_owner_branch_id_fkey"
            columns: ["owner_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          created_at: string
          end_at: string
          event_series_id: string | null
          id: string
          location: string | null
          name: string
          organization_id: string
          owner_branch_id: string
          start_at: string
          type: Database["public"]["Enums"]["event_type"]
        }
        Insert: {
          capacity?: number | null
          created_at?: string
          end_at: string
          event_series_id?: string | null
          id?: string
          location?: string | null
          name: string
          organization_id: string
          owner_branch_id: string
          start_at: string
          type: Database["public"]["Enums"]["event_type"]
        }
        Update: {
          capacity?: number | null
          created_at?: string
          end_at?: string
          event_series_id?: string | null
          id?: string
          location?: string | null
          name?: string
          organization_id?: string
          owner_branch_id?: string
          start_at?: string
          type?: Database["public"]["Enums"]["event_type"]
        }
        Relationships: [
          {
            foreignKeyName: "events_event_series_id_fkey"
            columns: ["event_series_id"]
            isOneToOne: false
            referencedRelation: "event_series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_owner_branch_id_fkey"
            columns: ["owner_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      giving: {
        Row: {
          amount: number
          branch_id: string
          contact_id: string | null
          created_at: string
          date: string
          event_id: string | null
          fund: string
          id: string
          organization_id: string
        }
        Insert: {
          amount: number
          branch_id: string
          contact_id?: string | null
          created_at?: string
          date?: string
          event_id?: string | null
          fund: string
          id?: string
          organization_id: string
        }
        Update: {
          amount?: number
          branch_id?: string
          contact_id?: string | null
          created_at?: string
          date?: string
          event_id?: string | null
          fund?: string
          id?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "giving_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "giving_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "giving_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "giving_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "households_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_by: string | null
          created_at: string
          email: string
          expires_at: string
          home_branch_id: string | null
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["app_role"]
          scope_id: string | null
          scope_type: string | null
          status: Database["public"]["Enums"]["invitation_status"]
          token: string
        }
        Insert: {
          accepted_by?: string | null
          created_at?: string
          email: string
          expires_at?: string
          home_branch_id?: string | null
          id?: string
          invited_by?: string | null
          role: Database["public"]["Enums"]["app_role"]
          scope_id?: string | null
          scope_type?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
        }
        Update: {
          accepted_by?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          home_branch_id?: string | null
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          scope_id?: string | null
          scope_type?: string | null
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_home_branch_id_fkey"
            columns: ["home_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      leadership_requests: {
        Row: {
          created_at: string
          id: string
          note: string | null
          requested_branch_id: string | null
          requested_role: Database["public"]["Enums"]["app_role"]
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["leadership_request_status"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          requested_branch_id?: string | null
          requested_role: Database["public"]["Enums"]["app_role"]
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["leadership_request_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          requested_branch_id?: string | null
          requested_role?: Database["public"]["Enums"]["app_role"]
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["leadership_request_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leadership_requests_requested_branch_id_fkey"
            columns: ["requested_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          contact_id: string | null
          created_at: string
          email: string
          full_name: string
          home_branch_id: string | null
          last_login_at: string | null
          organization_id: string
          phone: string | null
          status: Database["public"]["Enums"]["account_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          contact_id?: string | null
          created_at?: string
          email: string
          full_name: string
          home_branch_id?: string | null
          last_login_at?: string | null
          organization_id: string
          phone?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          email?: string
          full_name?: string
          home_branch_id?: string | null
          last_login_at?: string | null
          organization_id?: string
          phone?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_home_branch_id_fkey"
            columns: ["home_branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          contact_id: string
          created_at: string
          event_id: string
          id: string
          status: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          event_id: string
          id?: string
          status?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          event_id?: string
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      serving_assignments: {
        Row: {
          contact_id: string
          created_at: string
          event_id: string | null
          event_series_id: string | null
          id: string
          role: string
          status: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          event_id?: string | null
          event_series_id?: string | null
          id?: string
          role: string
          status?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          event_id?: string | null
          event_series_id?: string | null
          id?: string
          role?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "serving_assignments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serving_assignments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serving_assignments_event_series_id_fkey"
            columns: ["event_series_id"]
            isOneToOne: false
            referencedRelation: "event_series"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          scope_id: string | null
          scope_type: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          scope_id?: string | null
          scope_type?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          scope_id?: string | null
          scope_type?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      account_active: { Args: { _user_id: string }; Returns: boolean }
      can_see_branch: {
        Args: { _branch_id: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_finance: { Args: { _user_id: string }; Returns: boolean }
      is_main_pastor: { Args: { _user_id: string }; Returns: boolean }
      is_tech_admin: { Args: { _user_id: string }; Returns: boolean }
      is_youth_leader: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      account_status: "pending" | "active" | "suspended" | "deactivated"
      app_role:
        | "tech_admin"
        | "main_pastor"
        | "branch_pastor"
        | "cell_group_leader"
        | "youth_leader"
        | "ops_staff"
        | "finance_admin"
        | "member"
      branch_type: "main" | "daughter"
      event_type:
        | "sunday_service"
        | "midweek_prayer"
        | "cell_group"
        | "sunday_school"
        | "youth_meeting"
        | "special"
      invitation_status: "pending" | "accepted" | "revoked" | "expired"
      leadership_request_status: "pending" | "approved" | "rejected"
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
    Enums: {
      account_status: ["pending", "active", "suspended", "deactivated"],
      app_role: [
        "tech_admin",
        "main_pastor",
        "branch_pastor",
        "cell_group_leader",
        "youth_leader",
        "ops_staff",
        "finance_admin",
        "member",
      ],
      branch_type: ["main", "daughter"],
      event_type: [
        "sunday_service",
        "midweek_prayer",
        "cell_group",
        "sunday_school",
        "youth_meeting",
        "special",
      ],
      invitation_status: ["pending", "accepted", "revoked", "expired"],
      leadership_request_status: ["pending", "approved", "rejected"],
    },
  },
} as const
