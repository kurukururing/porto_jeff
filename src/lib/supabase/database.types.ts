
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
            "credentials": {
                  Row: {
                    "date": string | null,"id": string,"image_alt": string | null,"image_url": string | null,"issuer": string,"kind": Database["public"]['Enums']["credential_kind"],"sort_order": number,"title": string,"verify_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "date"?: string | null,"id"?: string,"image_alt"?: string | null,"image_url"?: string | null,"issuer": string,"kind": Database["public"]['Enums']["credential_kind"],"sort_order"?: number,"title": string,"verify_url"?: string | null
                  }
                  Update: {
                    "date"?: string | null,"id"?: string,"image_alt"?: string | null,"image_url"?: string | null,"issuer"?: string,"kind"?: Database["public"]['Enums']["credential_kind"],"sort_order"?: number,"title"?: string,"verify_url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"experiences": {
                  Row: {
                    "bullets_en": (string)[],"bullets_id": (string)[],"description_en": string | null,"description_id": string,"end_date": string | null,"id": string,"kind": Database["public"]['Enums']["experience_kind"],"org": string,"start_date": string,"title_en": string | null,"title_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bullets_en"?: (string)[],"bullets_id"?: (string)[],"description_en"?: string | null,"description_id"?: string,"end_date"?: string | null,"id"?: string,"kind": Database["public"]['Enums']["experience_kind"],"org": string,"start_date": string,"title_en"?: string | null,"title_id": string
                  }
                  Update: {
                    "bullets_en"?: (string)[],"bullets_id"?: (string)[],"description_en"?: string | null,"description_id"?: string,"end_date"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["experience_kind"],"org"?: string,"start_date"?: string,"title_en"?: string | null,"title_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"messages": {
                  Row: {
                    "body": string,"created_at": string,"email": string,"email_sent": boolean,"id": string,"ip_hash": string,"is_read": boolean,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"email": string,"email_sent"?: boolean,"id"?: string,"ip_hash": string,"is_read"?: boolean,"name": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"email"?: string,"email_sent"?: boolean,"id"?: string,"ip_hash"?: string,"is_read"?: boolean,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profile": {
                  Row: {
                    "bio_en": string | null,"bio_id": string,"campus": string,"cv_url": string | null,"email": string | null,"id": number,"name": string,"photo_alt": string | null,"photo_url": string | null,"roles_en": string | null,"roles_id": string,"socials": NonNullable<Json>,"stats": NonNullable<Json>,"updated_at": string,"whatsapp": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "bio_en"?: string | null,"bio_id"?: string,"campus"?: string,"cv_url"?: string | null,"email"?: string | null,"id"?: number,"name": string,"photo_alt"?: string | null,"photo_url"?: string | null,"roles_en"?: string | null,"roles_id"?: string,"socials"?: NonNullable<Json>,"stats"?: NonNullable<Json>,"updated_at"?: string,"whatsapp"?: string | null
                  }
                  Update: {
                    "bio_en"?: string | null,"bio_id"?: string,"campus"?: string,"cv_url"?: string | null,"email"?: string | null,"id"?: number,"name"?: string,"photo_alt"?: string | null,"photo_url"?: string | null,"roles_en"?: string | null,"roles_id"?: string,"socials"?: NonNullable<Json>,"stats"?: NonNullable<Json>,"updated_at"?: string,"whatsapp"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"project_images": {
                  Row: {
                    "alt": string,"id": string,"project_id": string,"sort_order": number,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt": string,"id"?: string,"project_id": string,"sort_order"?: number,"url": string
                  }
                  Update: {
                    "alt"?: string,"id"?: string,"project_id"?: string,"sort_order"?: number,"url"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_images_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    }
                  ]
                },"project_sections": {
                  Row: {
                    "body_en": string | null,"body_id": string,"id": string,"kind": Database["public"]['Enums']["section_kind"],"project_id": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "body_en"?: string | null,"body_id"?: string,"id"?: string,"kind": Database["public"]['Enums']["section_kind"],"project_id": string,"sort_order"?: number
                  }
                  Update: {
                    "body_en"?: string | null,"body_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["section_kind"],"project_id"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_sections_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    }
                  ]
                },"project_skills": {
                  Row: {
                    "project_id": string,"skill_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "project_id": string,"skill_id": string
                  }
                  Update: {
                    "project_id"?: string,"skill_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_skills_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "project_skills_skill_id_fkey"
      columns: ["skill_id"]
isOneToOne: false
      referencedRelation: "skills"
      referencedColumns: ["id"]
    }
                  ]
                },"projects": {
                  Row: {
                    "cover_alt": string | null,"cover_url": string | null,"created_at": string,"demo_url": string | null,"featured": boolean,"figma_url": string | null,"github_url": string | null,"id": string,"role_en": string | null,"role_id": string,"slug": string,"sort_order": number,"status": Database["public"]['Enums']["content_status"],"summary_en": string | null,"summary_id": string,"title_en": string | null,"title_id": string,"type": Database["public"]['Enums']["project_type"],"updated_at": string,"year": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "cover_alt"?: string | null,"cover_url"?: string | null,"created_at"?: string,"demo_url"?: string | null,"featured"?: boolean,"figma_url"?: string | null,"github_url"?: string | null,"id"?: string,"role_en"?: string | null,"role_id"?: string,"slug": string,"sort_order"?: number,"status"?: Database["public"]['Enums']["content_status"],"summary_en"?: string | null,"summary_id"?: string,"title_en"?: string | null,"title_id": string,"type": Database["public"]['Enums']["project_type"],"updated_at"?: string,"year"?: number | null
                  }
                  Update: {
                    "cover_alt"?: string | null,"cover_url"?: string | null,"created_at"?: string,"demo_url"?: string | null,"featured"?: boolean,"figma_url"?: string | null,"github_url"?: string | null,"id"?: string,"role_en"?: string | null,"role_id"?: string,"slug"?: string,"sort_order"?: number,"status"?: Database["public"]['Enums']["content_status"],"summary_en"?: string | null,"summary_id"?: string,"title_en"?: string | null,"title_id"?: string,"type"?: Database["public"]['Enums']["project_type"],"updated_at"?: string,"year"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"skills": {
                  Row: {
                    "category": Database["public"]['Enums']["skill_category"],"icon": string | null,"id": string,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "category": Database["public"]['Enums']["skill_category"],"icon"?: string | null,"id"?: string,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "category"?: Database["public"]['Enums']["skill_category"],"icon"?: string | null,"id"?: string,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           }
          }
          Enums: {
            "content_status": "draft"|"published","credential_kind": "certificate"|"achievement","experience_kind": "work"|"education"|"organization","project_type": "fullstack"|"uiux"|"both","section_kind": "problem"|"research"|"persona"|"flow"|"wireframe"|"final"|"result"|"learning","skill_category": "frontend"|"backend"|"database"|"uiux"|"tools"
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
            "content_status": ["draft", "published"],"credential_kind": ["certificate", "achievement"],"experience_kind": ["work", "education", "organization"],"project_type": ["fullstack", "uiux", "both"],"section_kind": ["problem", "research", "persona", "flow", "wireframe", "final", "result", "learning"],"skill_category": ["frontend", "backend", "database", "uiux", "tools"]
          }
        }
} as const
