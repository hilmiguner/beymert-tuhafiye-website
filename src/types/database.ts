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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          cover_media_id: string | null
          created_at: string
          description: string
          id: string
          name: string
          parent_id: string | null
          published_at: string | null
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["cms_content_status"]
          updated_at: string
        }
        Insert: {
          cover_media_id?: string | null
          created_at?: string
          description?: string
          id?: string
          name: string
          parent_id?: string | null
          published_at?: string | null
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          updated_at?: string
        }
        Update: {
          cover_media_id?: string | null
          created_at?: string
          description?: string
          id?: string
          name?: string
          parent_id?: string | null
          published_at?: string | null
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_cover_media_id_fkey"
            columns: ["cover_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_admins: {
        Row: {
          created_at: string
          display_name: string | null
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      color_series: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      colors: {
        Row: {
          created_at: string
          group_key: string
          hex: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          group_key: string
          hex?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_key?: string
          hex?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      concept_media: {
        Row: {
          concept_id: string
          is_cover: boolean
          media_id: string
          sort_order: number
        }
        Insert: {
          concept_id: string
          is_cover?: boolean
          media_id: string
          sort_order?: number
        }
        Update: {
          concept_id?: string
          is_cover?: boolean
          media_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "concept_media_concept_id_fkey"
            columns: ["concept_id"]
            isOneToOne: false
            referencedRelation: "concepts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "concept_media_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      concepts: {
        Row: {
          cover_media_id: string | null
          created_at: string
          description: string
          description_rich: Json | null
          id: string
          name: string
          published_at: string | null
          short_description: string
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["cms_content_status"]
          updated_at: string
          whatsapp_message: string | null
        }
        Insert: {
          cover_media_id?: string | null
          created_at?: string
          description?: string
          description_rich?: Json | null
          id?: string
          name: string
          published_at?: string | null
          short_description?: string
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          updated_at?: string
          whatsapp_message?: string | null
        }
        Update: {
          cover_media_id?: string | null
          created_at?: string
          description?: string
          description_rich?: Json | null
          id?: string
          name?: string
          published_at?: string | null
          short_description?: string
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          updated_at?: string
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "concepts_cover_media_id_fkey"
            columns: ["cover_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          category_id: string | null
          concept_id: string | null
          created_at: string
          description: string
          id: string
          media_id: string
          published_at: string | null
          sort_order: number
          status: Database["public"]["Enums"]["cms_content_status"]
          title: string
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          concept_id?: string | null
          created_at?: string
          description?: string
          id?: string
          media_id: string
          published_at?: string | null
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          title?: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          concept_id?: string | null
          created_at?: string
          description?: string
          id?: string
          media_id?: string
          published_at?: string | null
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_items_concept_id_fkey"
            columns: ["concept_id"]
            isOneToOne: false
            referencedRelation: "concepts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_items_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_image_crops: {
        Row: {
          media_id: string
          context: string
          viewport: string
          source_path: string
          source_width: number
          source_height: number
          frame_aspect: number
          x: number
          y: number
          width: number
          height: number
          revision: string
        }
        Insert: {
          media_id: string
          context: string
          viewport: string
          source_path: string
          source_width: number
          source_height: number
          frame_aspect: number
          x: number
          y: number
          width: number
          height: number
          revision?: string
        }
        Update: {
          media_id?: string
          context?: string
          viewport?: string
          source_path?: string
          source_width?: number
          source_height?: number
          frame_aspect?: number
          x?: number
          y?: number
          width?: number
          height?: number
          revision?: string
        }
        Relationships: [
          {
            foreignKeyName: "cms_image_crops_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          alt_text: string
          created_at: string
          created_by: string | null
          height: number | null
          id: string
          mime_type: string | null
          storage_path: string
          width: number | null
        }
        Insert: {
          alt_text: string
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          storage_path: string
          width?: number | null
        }
        Update: {
          alt_text?: string
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          storage_path?: string
          width?: number | null
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          category_id: string
          product_id: string
        }
        Insert: {
          category_id: string
          product_id: string
        }
        Update: {
          category_id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_color_series: {
        Row: {
          product_id: string
          series_id: string
          sort_order: number
        }
        Insert: {
          product_id: string
          series_id: string
          sort_order?: number
        }
        Update: {
          product_id?: string
          series_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_color_series_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_color_series_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "color_series"
            referencedColumns: ["id"]
          },
        ]
      }
      product_color_variant_media: {
        Row: {
          media_id: string
          sort_order: number
          variant_id: string
        }
        Insert: {
          media_id: string
          sort_order?: number
          variant_id: string
        }
        Update: {
          media_id?: string
          sort_order?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_color_variant_media_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_color_variant_media_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_color_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_color_variants: {
        Row: {
          color_id: string
          created_at: string
          id: string
          media_id: string | null
          product_id: string
          series_id: string | null
          sort_order: number
        }
        Insert: {
          color_id: string
          created_at?: string
          id?: string
          media_id?: string | null
          product_id: string
          series_id?: string | null
          sort_order?: number
        }
        Update: {
          color_id?: string
          created_at?: string
          id?: string
          media_id?: string | null
          product_id?: string
          series_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_color_variants_color_id_fkey"
            columns: ["color_id"]
            isOneToOne: false
            referencedRelation: "colors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_color_variants_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_color_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_color_variants_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "color_series"
            referencedColumns: ["id"]
          },
        ]
      }
      product_colors: {
        Row: {
          color_id: string
          product_id: string
          sort_order: number
        }
        Insert: {
          color_id: string
          product_id: string
          sort_order?: number
        }
        Update: {
          color_id?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_colors_color_id_fkey"
            columns: ["color_id"]
            isOneToOne: false
            referencedRelation: "colors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_colors_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_concepts: {
        Row: {
          concept_id: string
          product_id: string
        }
        Insert: {
          concept_id: string
          product_id: string
        }
        Update: {
          concept_id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_concepts_concept_id_fkey"
            columns: ["concept_id"]
            isOneToOne: false
            referencedRelation: "concepts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_concepts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_media: {
        Row: {
          caption: string
          is_cover: boolean
          media_id: string
          product_id: string
          sort_order: number
        }
        Insert: {
          caption?: string
          is_cover?: boolean
          media_id: string
          product_id: string
          sort_order?: number
        }
        Update: {
          caption?: string
          is_cover?: boolean
          media_id?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_media_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_media_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          colors: string[]
          created_at: string
          description: string
          description_rich: Json | null
          dimensions: string | null
          featured: boolean
          id: string
          name: string
          new_arrival: boolean
          published_at: string | null
          short_description: string
          slug: string
          sort_order: number
          status: Database["public"]["Enums"]["cms_content_status"]
          updated_at: string
          whatsapp_message: string | null
        }
        Insert: {
          category_id?: string | null
          colors?: string[]
          created_at?: string
          description?: string
          description_rich?: Json | null
          dimensions?: string | null
          featured?: boolean
          id?: string
          name: string
          new_arrival?: boolean
          published_at?: string | null
          short_description?: string
          slug: string
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          updated_at?: string
          whatsapp_message?: string | null
        }
        Update: {
          category_id?: string | null
          colors?: string[]
          created_at?: string
          description?: string
          description_rich?: Json | null
          dimensions?: string | null
          featured?: boolean
          id?: string
          name?: string
          new_arrival?: boolean
          published_at?: string | null
          short_description?: string
          slug?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["cms_content_status"]
          updated_at?: string
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      store_settings: {
        Row: {
          address: string | null
          default_whatsapp_message: string | null
          id: number
          location_label: string | null
          map_query: string | null
          opening_hours: Json
          phone: string | null
          short_name: string | null
          site_name: string | null
          social_links: Json
          updated_at: string
          updated_by: string | null
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          default_whatsapp_message?: string | null
          id?: number
          location_label?: string | null
          map_query?: string | null
          opening_hours?: Json
          phone?: string | null
          short_name?: string | null
          site_name?: string | null
          social_links?: Json
          updated_at?: string
          updated_by?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          default_whatsapp_message?: string | null
          id?: number
          location_label?: string | null
          map_query?: string | null
          opening_hours?: Json
          phone?: string | null
          short_name?: string | null
          site_name?: string | null
          social_links?: Json
          updated_at?: string
          updated_by?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      set_concept_cover: {
        Args: { p_concept_id: string; p_media_id: string }
        Returns: undefined
      }
      set_concept_products: {
        Args: { p_concept_id: string; p_product_ids: string[] }
        Returns: undefined
      }
      set_product_categories: {
        Args: { p_category_ids: string[]; p_product_id: string }
        Returns: undefined
      }
      set_product_color_selections: {
        Args: {
          p_color_ids: string[]
          p_product_id: string
          p_series_ids: string[]
        }
        Returns: undefined
      }
      set_product_color_variants: {
        Args: { p_product_id: string; p_variants: Json }
        Returns: undefined
      }
      set_product_cover: {
        Args: { p_media_id: string; p_product_id: string }
        Returns: undefined
      }
    }
    Enums: {
      cms_content_status: "draft" | "published" | "archived"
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
    Enums: {
      cms_content_status: ["draft", "published", "archived"],
    },
  },
} as const
