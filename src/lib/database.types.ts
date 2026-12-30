
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "carts": {
                  Row: {
                    "abandoned_at": string | null,"consent": boolean,"created_at": string,"email": string | null,"external_cart_id": string,"id": string,"items": NonNullable<Json>,"last_activity_at": string,"order_id": string | null,"order_total": number | null,"ordered_at": string | null,"recovered_by": string | null,"status": string,"store_id": string,"total": number,"updated_at": string,"utm": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                    "abandoned_at"?: string | null,"consent"?: boolean,"created_at"?: string,"email"?: string | null,"external_cart_id": string,"id"?: string,"items"?: NonNullable<Json>,"last_activity_at"?: string,"order_id"?: string | null,"order_total"?: number | null,"ordered_at"?: string | null,"recovered_by"?: string | null,"status"?: string,"store_id": string,"total"?: number,"updated_at"?: string,"utm"?: Json | null
                  }
                  Update: {
                    "abandoned_at"?: string | null,"consent"?: boolean,"created_at"?: string,"email"?: string | null,"external_cart_id"?: string,"id"?: string,"items"?: NonNullable<Json>,"last_activity_at"?: string,"order_id"?: string | null,"order_total"?: number | null,"ordered_at"?: string | null,"recovered_by"?: string | null,"status"?: string,"store_id"?: string,"total"?: number,"updated_at"?: string,"utm"?: Json | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "carts_recovered_by_fkey"
      columns: ["recovered_by"]
isOneToOne: false
      referencedRelation: "recovery_messages"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "carts_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"email_suppressions": {
                  Row: {
                    "created_at": string,"email": string,"reason": string,"store_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"reason": string,"store_id": string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"reason"?: string,"store_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "email_suppressions_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"recovery_messages": {
                  Row: {
                    "attempts": number,"cart_id": string,"claimed_at": string | null,"copy_closing": string | null,"copy_intro": string | null,"copy_source": string | null,"copy_subject": string | null,"created_at": string,"error": string | null,"id": string,"provider_message_id": string | null,"send_after": string,"sent_at": string | null,"status": string,"step": number
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"cart_id": string,"claimed_at"?: string | null,"copy_closing"?: string | null,"copy_intro"?: string | null,"copy_source"?: string | null,"copy_subject"?: string | null,"created_at"?: string,"error"?: string | null,"id"?: string,"provider_message_id"?: string | null,"send_after"?: string,"sent_at"?: string | null,"status"?: string,"step"?: number
                  }
                  Update: {
                    "attempts"?: number,"cart_id"?: string,"claimed_at"?: string | null,"copy_closing"?: string | null,"copy_intro"?: string | null,"copy_source"?: string | null,"copy_subject"?: string | null,"created_at"?: string,"error"?: string | null,"id"?: string,"provider_message_id"?: string | null,"send_after"?: string,"sent_at"?: string | null,"status"?: string,"step"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "recovery_messages_cart_id_fkey"
      columns: ["cart_id"]
isOneToOne: false
      referencedRelation: "carts"
      referencedColumns: ["id"]
    }
                  ]
                },"store_secrets": {
                  Row: {
                    "created_at": string,"store_id": string,"webhook_secret": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"store_id": string,"webhook_secret": string
                  }
                  Update: {
                    "created_at"?: string,"store_id"?: string,"webhook_secret"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_secrets_store_id_fkey"
      columns: ["store_id"]
isOneToOne: true
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"stores": {
                  Row: {
                    "ai_copy_enabled": boolean,"brand_voice": string | null,"created_at": string,"currency": string,"id": string,"max_discount_pct": number,"name": string,"site_url": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_copy_enabled"?: boolean,"brand_voice"?: string | null,"created_at"?: string,"currency"?: string,"id"?: string,"max_discount_pct"?: number,"name": string,"site_url": string,"workspace_id": string
                  }
                  Update: {
                    "ai_copy_enabled"?: boolean,"brand_voice"?: string | null,"created_at"?: string,"currency"?: string,"id"?: string,"max_discount_pct"?: number,"name"?: string,"site_url"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stores_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"webhook_events": {
                  Row: {
                    "event_id": string,"received_at": string,"store_id": string,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"received_at"?: string,"store_id": string,"type": string
                  }
                  Update: {
                    "event_id"?: string,"received_at"?: string,"store_id"?: string,"type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "webhook_events_store_id_fkey"
      columns: ["store_id"]
isOneToOne: false
      referencedRelation: "stores"
      referencedColumns: ["id"]
    }
                  ]
                },"workspace_members": {
                  Row: {
                    "created_at": string,"role": string,"user_id": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"role"?: string,"user_id": string,"workspace_id": string
                  }
                  Update: {
                    "created_at"?: string,"role"?: string,"user_id"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "workspace_members_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"workspaces": {
                  Row: {
                    "created_at": string,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "claim_event":
{ Args: { "p_event_id": string,"p_store": string,"p_type": string }; Returns: boolean
                           },
"claim_reminders":
{ Args: { "p_limit": number }; Returns: {
              "currency": string,"email": string,"external_cart_id": string,"items": Json,"message_id": string,"site_url": string,"store_name": string,"total": number,"webhook_secret": string
            }[]
                           },
"create_store":
{ Args: { "store_name": string,"url": string,"ws": string }; Returns: string
                           },
"create_workspace":
{ Args: { "ws_name": string }; Returns: string
                           },
"is_member":
{ Args: { "ws": string }; Returns: boolean
                           },
"mark_abandoned":
{ Args: { "p_quiet_minutes": number }; Returns: number
                           },
"mark_reminder_failed":
{ Args: { "p_error": string,"p_message": string }; Returns: undefined
                           },
"mark_reminder_sent":
{ Args: { "p_message": string,"p_provider_id"?: string }; Returns: undefined
                           },
"record_cart":
{ Args: { "p_cart_id": string,"p_consent": boolean,"p_email"?: string,"p_event_id": string,"p_items": Json,"p_occurred_at": string,"p_store": string,"p_total": number,"p_utm"?: Json }; Returns: string
                           },
"record_order":
{ Args: { "p_cart_id": string,"p_event_id": string,"p_order_id": string,"p_reminder"?: string,"p_store": string,"p_total": number }; Returns: string
                           },
"reminder_context":
{ Args: { "p_message": string }; Returns: {
              "ai_copy_enabled": boolean,"brand_voice": string,"copy_closing": string,"copy_intro": string,"copy_source": string,"copy_subject": string
            }[]
                           },
"retry_reminder":
{ Args: { "p_error": string,"p_message": string }; Returns: string
                           },
"save_reminder_copy":
{ Args: { "p_closing"?: string,"p_intro"?: string,"p_message": string,"p_source": string,"p_subject"?: string }; Returns: undefined
                           },
"store_recovery_stats":
{ Args: { "p_since": string,"p_store": string }; Returns: {
              "abandoned_carts": number,"recovered_orders": number,"recovered_revenue": number,"reminder_orders": number,"reminder_revenue": number,"reminders_sent": number
            }[]
                           },
"unsubscribe":
{ Args: { "p_message": string }; Returns: boolean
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
