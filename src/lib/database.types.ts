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
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          make: string | null
          model: string | null
          name: string
          notes: string | null
          property_id: string
          purchase_id: string | null
          purchased_on: string | null
          room_id: string | null
          serial_number: string | null
          updated_at: string
          warranty_expires_on: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          make?: string | null
          model?: string | null
          name: string
          notes?: string | null
          property_id: string
          purchase_id?: string | null
          purchased_on?: string | null
          room_id?: string | null
          serial_number?: string | null
          updated_at?: string
          warranty_expires_on?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          make?: string | null
          model?: string | null
          name?: string
          notes?: string | null
          property_id?: string
          purchase_id?: string | null
          purchased_on?: string | null
          room_id?: string | null
          serial_number?: string | null
          updated_at?: string
          warranty_expires_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchase_finance"
            referencedColumns: ["purchase_id"]
          },
          {
            foreignKeyName: "assets_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      bills: {
        Row: {
          amount: number | null
          asset_id: string | null
          category: string | null
          contract_end_date: string | null
          created_at: string
          created_by: string | null
          frequency: string | null
          household_id: string
          id: string
          name: string
          notes: string | null
          payment_day: number | null
          property_id: string | null
          supplier_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          asset_id?: string | null
          category?: string | null
          contract_end_date?: string | null
          created_at?: string
          created_by?: string | null
          frequency?: string | null
          household_id?: string
          id?: string
          name: string
          notes?: string | null
          payment_day?: number | null
          property_id?: string | null
          supplier_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          asset_id?: string | null
          category?: string | null
          contract_end_date?: string | null
          created_at?: string
          created_by?: string | null
          frequency?: string | null
          household_id?: string
          id?: string
          name?: string
          notes?: string | null
          payment_day?: number | null
          property_id?: string | null
          supplier_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bills_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          asset_id: string | null
          bill_id: string | null
          created_at: string
          created_by: string | null
          drive_file_id: string | null
          expires_on: string | null
          household_id: string
          id: string
          issued_on: string | null
          job_id: string | null
          kind: string | null
          migrated_at: string | null
          mime_type: string | null
          notes: string | null
          original_filename: string | null
          policy_id: string | null
          project_id: string | null
          property_id: string | null
          purchase_id: string | null
          quote_id: string | null
          reference_number: string | null
          source: string | null
          source_ref: string | null
          storage_path: string | null
          supplier_id: string | null
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          bill_id?: string | null
          created_at?: string
          created_by?: string | null
          drive_file_id?: string | null
          expires_on?: string | null
          household_id?: string
          id?: string
          issued_on?: string | null
          job_id?: string | null
          kind?: string | null
          migrated_at?: string | null
          mime_type?: string | null
          notes?: string | null
          original_filename?: string | null
          policy_id?: string | null
          project_id?: string | null
          property_id?: string | null
          purchase_id?: string | null
          quote_id?: string | null
          reference_number?: string | null
          source?: string | null
          source_ref?: string | null
          storage_path?: string | null
          supplier_id?: string | null
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          asset_id?: string | null
          bill_id?: string | null
          created_at?: string
          created_by?: string | null
          drive_file_id?: string | null
          expires_on?: string | null
          household_id?: string
          id?: string
          issued_on?: string | null
          job_id?: string | null
          kind?: string | null
          migrated_at?: string | null
          mime_type?: string | null
          notes?: string | null
          original_filename?: string | null
          policy_id?: string | null
          project_id?: string | null
          property_id?: string | null
          purchase_id?: string | null
          quote_id?: string | null
          reference_number?: string | null
          source?: string | null
          source_ref?: string | null
          storage_path?: string | null
          supplier_id?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_finance"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "documents_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "project_spend"
            referencedColumns: ["project_id"]
          },
          {
            foreignKeyName: "documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchase_finance"
            referencedColumns: ["purchase_id"]
          },
          {
            foreignKeyName: "documents_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      household_members: {
        Row: {
          created_at: string
          display_name: string | null
          household_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          household_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          household_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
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
      job_snags: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          household_id: string
          id: string
          job_id: string
          resolved_on: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description: string
          household_id?: string
          id?: string
          job_id: string
          resolved_on?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          household_id?: string
          id?: string
          job_id?: string
          resolved_on?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_snags_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_snags_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_finance"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "job_snags_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          completed_on: string | null
          created_at: string
          created_by: string | null
          description: string | null
          household_id: string
          id: string
          kind: string
          notes: string | null
          project_id: string | null
          property_id: string
          rental_expense: boolean
          room_id: string | null
          signed_off: boolean
          started_on: string | null
          status: string
          supplier_id: string | null
          title: string
          updated_at: string
          warranty_expires_on: string | null
          warranty_months: number | null
        }
        ComputedFields: never
        Insert: {
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          household_id?: string
          id?: string
          kind?: string
          notes?: string | null
          project_id?: string | null
          property_id: string
          rental_expense?: boolean
          room_id?: string | null
          signed_off?: boolean
          started_on?: string | null
          status?: string
          supplier_id?: string | null
          title: string
          updated_at?: string
          warranty_expires_on?: string | null
          warranty_months?: number | null
        }
        Update: {
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          household_id?: string
          id?: string
          kind?: string
          notes?: string | null
          project_id?: string | null
          property_id?: string
          rental_expense?: boolean
          room_id?: string | null
          signed_off?: boolean
          started_on?: string | null
          status?: string
          supplier_id?: string | null
          title?: string
          updated_at?: string
          warranty_expires_on?: string | null
          warranty_months?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "project_spend"
            referencedColumns: ["project_id"]
          },
          {
            foreignKeyName: "jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_schedule: {
        Row: {
          amount_due: number
          created_at: string
          created_by: string | null
          due_date: string | null
          household_id: string
          id: string
          job_id: string | null
          label: string
          purchase_id: string | null
          quote_id: string | null
          trigger_note: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_due: number
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          household_id?: string
          id?: string
          job_id?: string | null
          label: string
          purchase_id?: string | null
          quote_id?: string | null
          trigger_note?: string | null
          updated_at?: string
        }
        Update: {
          amount_due?: number
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          household_id?: string
          id?: string
          job_id?: string | null
          label?: string
          purchase_id?: string | null
          quote_id?: string | null
          trigger_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_schedule_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_schedule_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_finance"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "payment_schedule_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_schedule_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchase_finance"
            referencedColumns: ["purchase_id"]
          },
          {
            foreignKeyName: "payment_schedule_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_schedule_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          job_id: string | null
          method: string | null
          notes: string | null
          paid_on: string
          purchase_id: string | null
          reference: string | null
          schedule_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          job_id?: string | null
          method?: string | null
          notes?: string | null
          paid_on?: string
          purchase_id?: string | null
          reference?: string | null
          schedule_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          job_id?: string | null
          method?: string | null
          notes?: string | null
          paid_on?: string
          purchase_id?: string | null
          reference?: string | null
          schedule_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_finance"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "payments_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchase_finance"
            referencedColumns: ["purchase_id"]
          },
          {
            foreignKeyName: "payments_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "payment_schedule"
            referencedColumns: ["id"]
          },
        ]
      }
      policies: {
        Row: {
          created_at: string
          created_by: string | null
          excess: number | null
          household_id: string
          id: string
          insurer: string | null
          kind: string
          notes: string | null
          policy_number: string | null
          premium: number | null
          premium_frequency: string | null
          property_id: string | null
          renewal_date: string | null
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          excess?: number | null
          household_id?: string
          id?: string
          insurer?: string | null
          kind: string
          notes?: string | null
          policy_number?: string | null
          premium?: number | null
          premium_frequency?: string | null
          property_id?: string | null
          renewal_date?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          excess?: number | null
          household_id?: string
          id?: string
          insurer?: string | null
          kind?: string
          notes?: string | null
          policy_number?: string | null
          premium?: number | null
          premium_frequency?: string | null
          property_id?: string | null
          renewal_date?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "policies_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "policies_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          budget: number | null
          created_at: string
          created_by: string | null
          end_date: string | null
          household_id: string
          id: string
          name: string
          notes: string | null
          property_id: string
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          household_id?: string
          id?: string
          name: string
          notes?: string | null
          property_id: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          budget?: number | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          household_id?: string
          id?: string
          name?: string
          notes?: string | null
          property_id?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          address: string | null
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          kind: string
          name: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          kind?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          kind?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "properties_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          created_at: string
          created_by: string | null
          delivered_on: string | null
          delivery_date: string | null
          household_id: string
          id: string
          item: string
          notes: string | null
          ordered_on: string | null
          price: number
          project_id: string | null
          property_id: string
          rental_expense: boolean
          room_id: string | null
          status: string
          supplier_id: string | null
          updated_at: string
          warranty_expires_on: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          delivered_on?: string | null
          delivery_date?: string | null
          household_id?: string
          id?: string
          item: string
          notes?: string | null
          ordered_on?: string | null
          price: number
          project_id?: string | null
          property_id: string
          rental_expense?: boolean
          room_id?: string | null
          status?: string
          supplier_id?: string | null
          updated_at?: string
          warranty_expires_on?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          delivered_on?: string | null
          delivery_date?: string | null
          household_id?: string
          id?: string
          item?: string
          notes?: string | null
          ordered_on?: string | null
          price?: number
          project_id?: string | null
          property_id?: string
          rental_expense?: boolean
          room_id?: string | null
          status?: string
          supplier_id?: string | null
          updated_at?: string
          warranty_expires_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchases_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "project_spend"
            referencedColumns: ["project_id"]
          },
          {
            foreignKeyName: "purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          amount_ex_vat: number
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          job_id: string
          notes: string | null
          received_on: string | null
          reference: string | null
          status: string
          supplier_id: string | null
          total: number | null
          updated_at: string
          valid_until: string | null
          vat_amount: number
        }
        ComputedFields: never
        Insert: {
          amount_ex_vat: number
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          job_id: string
          notes?: string | null
          received_on?: string | null
          reference?: string | null
          status?: string
          supplier_id?: string | null
          total?: never
          updated_at?: string
          valid_until?: string | null
          vat_amount?: number
        }
        Update: {
          amount_ex_vat?: number
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          job_id?: string
          notes?: string | null
          received_on?: string | null
          reference?: string | null
          status?: string
          supplier_id?: string | null
          total?: never
          updated_at?: string
          valid_until?: string | null
          vat_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotes_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_finance"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "quotes_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          created_at: string
          created_by: string | null
          done_on: string | null
          due_on: string
          household_id: string
          id: string
          notes: string | null
          property_id: string | null
          source: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          done_on?: string | null
          due_on: string
          household_id?: string
          id?: string
          notes?: string | null
          property_id?: string | null
          source?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          done_on?: string | null
          due_on?: string
          household_id?: string
          id?: string
          notes?: string | null
          property_id?: string | null
          source?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          name: string
          property_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          name: string
          property_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          name?: string
          property_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rooms_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rooms_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      schema_version: {
        Row: {
          applied_at: string
          description: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          description?: string | null
          version: number
        }
        Update: {
          applied_at?: string
          description?: string | null
          version?: number
        }
        Relationships: []
      }
      supplier_credentials: {
        Row: {
          created_at: string
          created_by: string | null
          expires_on: string | null
          household_id: string
          id: string
          notes: string | null
          reference_number: string | null
          scheme: string
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_on?: string | null
          household_id?: string
          id?: string
          notes?: string | null
          reference_number?: string | null
          scheme: string
          supplier_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_on?: string | null
          household_id?: string
          id?: string
          notes?: string | null
          reference_number?: string | null
          scheme?: string
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_credentials_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_credentials_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_properties: {
        Row: {
          created_at: string
          created_by: string | null
          household_id: string
          property_id: string
          supplier_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          property_id: string
          supplier_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          household_id?: string
          property_id?: string
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_properties_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_properties_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          active: boolean
          address: string | null
          contact_name: string | null
          created_at: string
          created_by: string | null
          email: string | null
          household_id: string
          id: string
          name: string
          notes: string | null
          phone: string | null
          rating: number | null
          trade: string | null
          updated_at: string
          website: string | null
          would_use_again: boolean | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string | null
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          household_id?: string
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          rating?: number | null
          trade?: string | null
          updated_at?: string
          website?: string | null
          would_use_again?: boolean | null
        }
        Update: {
          active?: boolean
          address?: string | null
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          household_id?: string
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          rating?: number | null
          trade?: string | null
          updated_at?: string
          website?: string | null
          would_use_again?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      variations: {
        Row: {
          agreed_on: string | null
          amount: number
          created_at: string
          created_by: string | null
          description: string
          household_id: string
          id: string
          job_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreed_on?: string | null
          amount: number
          created_at?: string
          created_by?: string | null
          description: string
          household_id?: string
          id?: string
          job_id: string
          updated_at?: string
        }
        Update: {
          agreed_on?: string | null
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string
          household_id?: string
          id?: string
          job_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "variations_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "variations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_finance"
            referencedColumns: ["job_id"]
          },
          {
            foreignKeyName: "variations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      due_soon: {
        Row: {
          due_on: string | null
          household_id: string | null
          kind: string | null
          property_id: string | null
          source: string | null
          source_id: string | null
          source_table: string | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      job_finance: {
        Row: {
          contract_value: number | null
          household_id: string | null
          job_id: string | null
          outstanding: number | null
          paid: number | null
          project_id: string | null
          quoted_total: number | null
          title: string | null
          variations_total: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "jobs_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "project_spend"
            referencedColumns: ["project_id"]
          },
          {
            foreignKeyName: "jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_spend: {
        Row: {
          budget: number | null
          budget_remaining: number | null
          committed: number | null
          household_id: string | null
          name: string | null
          paid: number | null
          project_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "projects_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_finance: {
        Row: {
          household_id: string | null
          item: string | null
          outstanding: number | null
          paid: number | null
          price: number | null
          project_id: string | null
          purchase_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "purchases_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "project_spend"
            referencedColumns: ["project_id"]
          },
          {
            foreignKeyName: "purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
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
