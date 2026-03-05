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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          association_id: string | null
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          association_id?: string | null
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          association_id?: string | null
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_settings_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      associations: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          email: string | null
          id: string
          identifier: string
          location: string | null
          logo_url: string | null
          name: string
          phone: string | null
          primary_color: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          identifier: string
          location?: string | null
          logo_url?: string | null
          name: string
          phone?: string | null
          primary_color?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          email?: string | null
          id?: string
          identifier?: string
          location?: string | null
          logo_url?: string | null
          name?: string
          phone?: string | null
          primary_color?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      bank_accounts: {
        Row: {
          association_id: string | null
          conditions_retrait: string | null
          created_at: string
          id: string
          solde_total: number
          taux_interet: number
          type: Database["public"]["Enums"]["bank_type"]
          updated_at: string
        }
        Insert: {
          association_id?: string | null
          conditions_retrait?: string | null
          created_at?: string
          id?: string
          solde_total?: number
          taux_interet?: number
          type: Database["public"]["Enums"]["bank_type"]
          updated_at?: string
        }
        Update: {
          association_id?: string | null
          conditions_retrait?: string | null
          created_at?: string
          id?: string
          solde_total?: number
          taux_interet?: number
          type?: Database["public"]["Enums"]["bank_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_transactions: {
        Row: {
          association_id: string | null
          bank_type: Database["public"]["Enums"]["bank_type"]
          created_at: string
          date: string
          description: string | null
          id: string
          member_id: string
          montant: number
          type: Database["public"]["Enums"]["transaction_type"]
        }
        Insert: {
          association_id?: string | null
          bank_type: Database["public"]["Enums"]["bank_type"]
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          member_id: string
          montant: number
          type: Database["public"]["Enums"]["transaction_type"]
        }
        Update: {
          association_id?: string | null
          bank_type?: Database["public"]["Enums"]["bank_type"]
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          member_id?: string
          montant?: number
          type?: Database["public"]["Enums"]["transaction_type"]
        }
        Relationships: [
          {
            foreignKeyName: "bank_transactions_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      caisse_accounts: {
        Row: {
          association_id: string | null
          created_at: string
          description: string | null
          id: string
          solde_total: number
          type: Database["public"]["Enums"]["caisse_type"]
          updated_at: string
        }
        Insert: {
          association_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          solde_total?: number
          type: Database["public"]["Enums"]["caisse_type"]
          updated_at?: string
        }
        Update: {
          association_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          solde_total?: number
          type?: Database["public"]["Enums"]["caisse_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "caisse_accounts_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      caisse_transactions: {
        Row: {
          association_id: string | null
          caisse_type: Database["public"]["Enums"]["caisse_type"]
          created_at: string
          date: string
          description: string | null
          id: string
          member_id: string | null
          montant: number
          type: string
        }
        Insert: {
          association_id?: string | null
          caisse_type: Database["public"]["Enums"]["caisse_type"]
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          member_id?: string | null
          montant: number
          type: string
        }
        Update: {
          association_id?: string | null
          caisse_type?: Database["public"]["Enums"]["caisse_type"]
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          member_id?: string | null
          montant?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "caisse_transactions_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "caisse_transactions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          association_id: string | null
          created_at: string
          description: string | null
          file_name: string
          file_url: string
          id: string
          titre: string
          type: Database["public"]["Enums"]["document_type"]
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          association_id?: string | null
          created_at?: string
          description?: string | null
          file_name: string
          file_url: string
          id?: string
          titre: string
          type: Database["public"]["Enums"]["document_type"]
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          association_id?: string | null
          created_at?: string
          description?: string | null
          file_name?: string
          file_url?: string
          id?: string
          titre?: string
          type?: Database["public"]["Enums"]["document_type"]
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      loans: {
        Row: {
          association_id: string | null
          bank_type: Database["public"]["Enums"]["bank_type"]
          created_at: string
          date_emprunt: string
          date_remboursement: string
          id: string
          is_rembourse: boolean
          member_id: string
          montant_a_rembourser: number
          montant_emprunte: number
          taux_interet: number
        }
        Insert: {
          association_id?: string | null
          bank_type: Database["public"]["Enums"]["bank_type"]
          created_at?: string
          date_emprunt?: string
          date_remboursement: string
          id?: string
          is_rembourse?: boolean
          member_id: string
          montant_a_rembourser: number
          montant_emprunte: number
          taux_interet: number
        }
        Update: {
          association_id?: string | null
          bank_type?: Database["public"]["Enums"]["bank_type"]
          created_at?: string
          date_emprunt?: string
          date_remboursement?: string
          id?: string
          is_rembourse?: boolean
          member_id?: string
          montant_a_rembourser?: number
          montant_emprunte?: number
          taux_interet?: number
        }
        Relationships: [
          {
            foreignKeyName: "loans_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loans_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          association_id: string | null
          created_at: string
          date_adhesion: string
          date_naissance: string | null
          email: string | null
          first_name: string
          id: string
          is_active: boolean
          last_name: string
          location: string | null
          phone: string
          pin: string
          position_tontine_hebdo: number | null
          role: Database["public"]["Enums"]["member_role"]
          solde_annuelle: number
          solde_scolaire: number
          solde_secours: number
          status: Database["public"]["Enums"]["member_status"]
          total_sanctions: number
          updated_at: string
        }
        Insert: {
          association_id?: string | null
          created_at?: string
          date_adhesion?: string
          date_naissance?: string | null
          email?: string | null
          first_name: string
          id?: string
          is_active?: boolean
          last_name: string
          location?: string | null
          phone: string
          pin: string
          position_tontine_hebdo?: number | null
          role?: Database["public"]["Enums"]["member_role"]
          solde_annuelle?: number
          solde_scolaire?: number
          solde_secours?: number
          status?: Database["public"]["Enums"]["member_status"]
          total_sanctions?: number
          updated_at?: string
        }
        Update: {
          association_id?: string | null
          created_at?: string
          date_adhesion?: string
          date_naissance?: string | null
          email?: string | null
          first_name?: string
          id?: string
          is_active?: boolean
          last_name?: string
          location?: string | null
          phone?: string
          pin?: string
          position_tontine_hebdo?: number | null
          role?: Database["public"]["Enums"]["member_role"]
          solde_annuelle?: number
          solde_scolaire?: number
          solde_secours?: number
          status?: Database["public"]["Enums"]["member_status"]
          total_sanctions?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "members_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
        ]
      }
      nouvelles_famille: {
        Row: {
          association_id: string | null
          created_at: string
          date: string
          description: string
          id: string
          member_id: string
          montant_solidarite: number | null
          titre: string
          type: Database["public"]["Enums"]["event_type"]
        }
        Insert: {
          association_id?: string | null
          created_at?: string
          date?: string
          description: string
          id?: string
          member_id: string
          montant_solidarite?: number | null
          titre: string
          type: Database["public"]["Enums"]["event_type"]
        }
        Update: {
          association_id?: string | null
          created_at?: string
          date?: string
          description?: string
          id?: string
          member_id?: string
          montant_solidarite?: number | null
          titre?: string
          type?: Database["public"]["Enums"]["event_type"]
        }
        Relationships: [
          {
            foreignKeyName: "nouvelles_famille_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nouvelles_famille_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      recent_transactions: {
        Row: {
          association_id: string | null
          category: string
          created_at: string
          date: string
          description: string | null
          id: string
          member_id: string
          montant: number
          type: string
        }
        Insert: {
          association_id?: string | null
          category: string
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          member_id: string
          montant: number
          type: string
        }
        Update: {
          association_id?: string | null
          category?: string
          created_at?: string
          date?: string
          description?: string | null
          id?: string
          member_id?: string
          montant?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "recent_transactions_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recent_transactions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      seance_presences: {
        Row: {
          created_at: string
          id: string
          member_id: string
          seance_id: string
          status: Database["public"]["Enums"]["presence_status"]
        }
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          seance_id: string
          status?: Database["public"]["Enums"]["presence_status"]
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          seance_id?: string
          status?: Database["public"]["Enums"]["presence_status"]
        }
        Relationships: [
          {
            foreignKeyName: "seance_presences_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seance_presences_seance_id_fkey"
            columns: ["seance_id"]
            isOneToOne: false
            referencedRelation: "seances"
            referencedColumns: ["id"]
          },
        ]
      }
      seances: {
        Row: {
          association_id: string | null
          created_at: string
          date: string
          heure: string
          id: string
          lieu: string
          ordre_jour: string[]
          president_seance_id: string | null
          pv_content: string | null
          secretaire_seance_id: string | null
          status: Database["public"]["Enums"]["seance_status"]
          updated_at: string
        }
        Insert: {
          association_id?: string | null
          created_at?: string
          date: string
          heure: string
          id?: string
          lieu: string
          ordre_jour?: string[]
          president_seance_id?: string | null
          pv_content?: string | null
          secretaire_seance_id?: string | null
          status?: Database["public"]["Enums"]["seance_status"]
          updated_at?: string
        }
        Update: {
          association_id?: string | null
          created_at?: string
          date?: string
          heure?: string
          id?: string
          lieu?: string
          ordre_jour?: string[]
          president_seance_id?: string | null
          pv_content?: string | null
          secretaire_seance_id?: string | null
          status?: Database["public"]["Enums"]["seance_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seances_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seances_president_seance_id_fkey"
            columns: ["president_seance_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seances_secretaire_seance_id_fkey"
            columns: ["secretaire_seance_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      tontine_members: {
        Row: {
          created_at: string
          date_reception: string | null
          has_received: boolean
          id: string
          member_id: string
          position: number
          tontine_id: string
        }
        Insert: {
          created_at?: string
          date_reception?: string | null
          has_received?: boolean
          id?: string
          member_id: string
          position?: number
          tontine_id: string
        }
        Update: {
          created_at?: string
          date_reception?: string | null
          has_received?: boolean
          id?: string
          member_id?: string
          position?: number
          tontine_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tontine_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tontine_members_tontine_id_fkey"
            columns: ["tontine_id"]
            isOneToOne: false
            referencedRelation: "tontines"
            referencedColumns: ["id"]
          },
        ]
      }
      tontine_payments: {
        Row: {
          created_at: string
          date: string
          id: string
          is_paid: boolean
          member_id: string
          montant: number
          semaine: number
          tontine_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          is_paid?: boolean
          member_id: string
          montant: number
          semaine: number
          tontine_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          is_paid?: boolean
          member_id?: string
          montant?: number
          semaine?: number
          tontine_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tontine_payments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tontine_payments_tontine_id_fkey"
            columns: ["tontine_id"]
            isOneToOne: false
            referencedRelation: "tontines"
            referencedColumns: ["id"]
          },
        ]
      }
      tontines: {
        Row: {
          association_id: string | null
          created_at: string
          cycle_actuel: number
          date_debut: string
          date_fin: string | null
          id: string
          is_active: boolean
          montant_cotisation: number
          name: string
          prochain_beneficiaire_date: string | null
          prochain_beneficiaire_id: string | null
          rate_type: string
          total_collecte: number
          total_cycles: number
          type: string
          updated_at: string
        }
        Insert: {
          association_id?: string | null
          created_at?: string
          cycle_actuel?: number
          date_debut: string
          date_fin?: string | null
          id?: string
          is_active?: boolean
          montant_cotisation: number
          name: string
          prochain_beneficiaire_date?: string | null
          prochain_beneficiaire_id?: string | null
          rate_type?: string
          total_collecte?: number
          total_cycles: number
          type: string
          updated_at?: string
        }
        Update: {
          association_id?: string | null
          created_at?: string
          cycle_actuel?: number
          date_debut?: string
          date_fin?: string | null
          id?: string
          is_active?: boolean
          montant_cotisation?: number
          name?: string
          prochain_beneficiaire_date?: string | null
          prochain_beneficiaire_id?: string | null
          rate_type?: string
          total_collecte?: number
          total_cycles?: number
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tontines_association_id_fkey"
            columns: ["association_id"]
            isOneToOne: false
            referencedRelation: "associations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tontines_prochain_beneficiaire_id_fkey"
            columns: ["prochain_beneficiaire_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      bank_type: "scolaire" | "annuelle"
      caisse_type: "secours" | "sanctions"
      document_type: "statuts" | "reglement" | "liste_membres" | "pv_reunion"
      event_type: "naissance" | "mariage" | "deces" | "promotion" | "autre"
      member_role:
        | "president"
        | "vice-president"
        | "secretaire"
        | "secretaire-adjoint"
        | "commissaire"
        | "commissaire-adjoint"
        | "tresorier"
        | "senseur"
        | "vice-senseur"
        | "membre"
      member_status: "actif" | "inactif" | "demissionnaire" | "decede"
      presence_status: "present" | "absent" | "excuse"
      seance_status: "planifiee" | "terminee" | "annulee"
      transaction_type:
        | "depot"
        | "retrait"
        | "achat"
        | "emprunt"
        | "remboursement"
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
      bank_type: ["scolaire", "annuelle"],
      caisse_type: ["secours", "sanctions"],
      document_type: ["statuts", "reglement", "liste_membres", "pv_reunion"],
      event_type: ["naissance", "mariage", "deces", "promotion", "autre"],
      member_role: [
        "president",
        "vice-president",
        "secretaire",
        "secretaire-adjoint",
        "commissaire",
        "commissaire-adjoint",
        "tresorier",
        "senseur",
        "vice-senseur",
        "membre",
      ],
      member_status: ["actif", "inactif", "demissionnaire", "decede"],
      presence_status: ["present", "absent", "excuse"],
      seance_status: ["planifiee", "terminee", "annulee"],
      transaction_type: [
        "depot",
        "retrait",
        "achat",
        "emprunt",
        "remboursement",
      ],
    },
  },
} as const
