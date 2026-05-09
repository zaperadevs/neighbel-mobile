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
      admin_allowlist: {
        Row: {
          added_by: string | null
          created_at: string
          email: string
          id: string
        }
        Insert: {
          added_by?: string | null
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      admin_invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by_admin_id: string
          last_sent_at: string | null
          revoked_at: string | null
          status: string
          token_hash: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by_admin_id: string
          last_sent_at?: string | null
          revoked_at?: string | null
          status?: string
          token_hash: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by_admin_id?: string
          last_sent_at?: string | null
          revoked_at?: string | null
          status?: string
          token_hash?: string
        }
        Relationships: []
      }
      agent_license_submissions: {
        Row: {
          agent_user_id: string
          id: string
          license_brokerage: string | null
          license_number: string
          license_state_issued: string
          rejected_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
        }
        Insert: {
          agent_user_id: string
          id?: string
          license_brokerage?: string | null
          license_number: string
          license_state_issued: string
          rejected_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
        }
        Update: {
          agent_user_id?: string
          id?: string
          license_brokerage?: string | null
          license_number?: string
          license_state_issued?: string
          rejected_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
        }
        Relationships: []
      }
      agent_licenses: {
        Row: {
          agent_user_id: string
          created_at: string
          id: string
          license_brokerage: string | null
          license_number: string
          license_state: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          agent_user_id: string
          created_at?: string
          id?: string
          license_brokerage?: string | null
          license_number: string
          license_state: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          agent_user_id?: string
          created_at?: string
          id?: string
          license_brokerage?: string | null
          license_number?: string
          license_state?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      auth_security_events: {
        Row: {
          created_at: string
          email_hash: string | null
          email_normalized: string | null
          event_type: string
          id: string
          ip_hash: string | null
          meta: Json | null
          result: string
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          email_hash?: string | null
          email_normalized?: string | null
          event_type: string
          id?: string
          ip_hash?: string | null
          meta?: Json | null
          result: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email_hash?: string | null
          email_normalized?: string | null
          event_type?: string
          id?: string
          ip_hash?: string | null
          meta?: Json | null
          result?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      canonical_properties: {
        Row: {
          address_line1: string
          canonical_baths: number | null
          canonical_beds: number | null
          canonical_description: string | null
          canonical_price: number | null
          canonical_sqft: number | null
          city: string
          created_at: string
          default_listing_id: string | null
          default_reason: string | null
          id: string
          normalized_address_key: string
          state: string
          status: string
          updated_at: string
          zip: string
        }
        Insert: {
          address_line1: string
          canonical_baths?: number | null
          canonical_beds?: number | null
          canonical_description?: string | null
          canonical_price?: number | null
          canonical_sqft?: number | null
          city: string
          created_at?: string
          default_listing_id?: string | null
          default_reason?: string | null
          id?: string
          normalized_address_key: string
          state: string
          status?: string
          updated_at?: string
          zip: string
        }
        Update: {
          address_line1?: string
          canonical_baths?: number | null
          canonical_beds?: number | null
          canonical_description?: string | null
          canonical_price?: number | null
          canonical_sqft?: number | null
          city?: string
          created_at?: string
          default_listing_id?: string | null
          default_reason?: string | null
          id?: string
          normalized_address_key?: string
          state?: string
          status?: string
          updated_at?: string
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: "canonical_properties_default_listing_fkey"
            columns: ["default_listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      communication_audit_logs: {
        Row: {
          actor_user_id: string | null
          agent_user_id: string | null
          created_at: string
          event_type: string
          id: string
          listing_id: string | null
          message_id: string | null
          metadata: Json | null
          seller_user_id: string | null
        }
        Insert: {
          actor_user_id?: string | null
          agent_user_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          listing_id?: string | null
          message_id?: string | null
          metadata?: Json | null
          seller_user_id?: string | null
        }
        Update: {
          actor_user_id?: string | null
          agent_user_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          listing_id?: string | null
          message_id?: string | null
          metadata?: Json | null
          seller_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "communication_audit_logs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communication_audit_logs_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          acted_at: string | null
          action_token: string | null
          agent_user_id: string
          blocked_at: string | null
          buyer_user_id: string
          context: string | null
          created_at: string
          declined_effective_at: string | null
          id: string
          last_actor_user_id: string | null
          pending_action: string | null
          status: string
        }
        Insert: {
          acted_at?: string | null
          action_token?: string | null
          agent_user_id: string
          blocked_at?: string | null
          buyer_user_id: string
          context?: string | null
          created_at?: string
          declined_effective_at?: string | null
          id?: string
          last_actor_user_id?: string | null
          pending_action?: string | null
          status?: string
        }
        Update: {
          acted_at?: string | null
          action_token?: string | null
          agent_user_id?: string
          blocked_at?: string | null
          buyer_user_id?: string
          context?: string | null
          created_at?: string
          declined_effective_at?: string | null
          id?: string
          last_actor_user_id?: string | null
          pending_action?: string | null
          status?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          agent_user_id: string
          buyer_user_id: string
          connection_id: string | null
          created_at: string
          id: string
          listing_id: string | null
          thread_key: string
        }
        Insert: {
          agent_user_id: string
          buyer_user_id: string
          connection_id?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          thread_key: string
        }
        Update: {
          agent_user_id?: string
          buyer_user_id?: string
          connection_id?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          thread_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      email_events: {
        Row: {
          created_at: string
          error: string | null
          id: string
          provider: string
          provider_message_id: string | null
          request_id: string | null
          status: string
          to_email: string
          to_user_id: string
          type: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          provider?: string
          provider_message_id?: string | null
          request_id?: string | null
          status: string
          to_email: string
          to_user_id: string
          type: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          provider?: string
          provider_message_id?: string | null
          request_id?: string | null
          status?: string
          to_email?: string
          to_user_id?: string
          type?: string
        }
        Relationships: []
      }
      listing_photos: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          sort_order: number
          storage_path: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          address_line1: string
          agent_user_id: string | null
          baths: number
          beds: number
          canonical_property_id: string | null
          city: string
          created_at: string
          default_reason: string | null
          description: string | null
          id: string
          is_default_representation: boolean
          is_fsbo: boolean
          is_single_story: boolean
          multifamily_sale_scope: string | null
          multifamily_total_units: number | null
          multifamily_unit_label: string | null
          owner_user_id: string
          price: number
          property_type: string | null
          representation_score: number | null
          representation_status: string
          score_breakdown: Json | null
          score_updated_at: string | null
          seller_link_source: string | null
          seller_link_status: string
          seller_linked_at: string | null
          seller_user_id: string | null
          sqft: number
          state: string
          status: string
          updated_at: string
          zip: string
        }
        Insert: {
          address_line1: string
          agent_user_id?: string | null
          baths: number
          beds: number
          canonical_property_id?: string | null
          city: string
          created_at?: string
          default_reason?: string | null
          description?: string | null
          id?: string
          is_default_representation?: boolean
          is_fsbo?: boolean
          is_single_story?: boolean
          multifamily_sale_scope?: string | null
          multifamily_total_units?: number | null
          multifamily_unit_label?: string | null
          owner_user_id: string
          price: number
          property_type?: string | null
          representation_score?: number | null
          representation_status?: string
          score_breakdown?: Json | null
          score_updated_at?: string | null
          seller_link_source?: string | null
          seller_link_status?: string
          seller_linked_at?: string | null
          seller_user_id?: string | null
          sqft: number
          state: string
          status?: string
          updated_at?: string
          zip: string
        }
        Update: {
          address_line1?: string
          agent_user_id?: string | null
          baths?: number
          beds?: number
          canonical_property_id?: string | null
          city?: string
          created_at?: string
          default_reason?: string | null
          description?: string | null
          id?: string
          is_default_representation?: boolean
          is_fsbo?: boolean
          is_single_story?: boolean
          multifamily_sale_scope?: string | null
          multifamily_total_units?: number | null
          multifamily_unit_label?: string | null
          owner_user_id?: string
          price?: number
          property_type?: string | null
          representation_score?: number | null
          representation_status?: string
          score_breakdown?: Json | null
          score_updated_at?: string | null
          seller_link_source?: string | null
          seller_link_status?: string
          seller_linked_at?: string | null
          seller_user_id?: string | null
          sqft?: number
          state?: string
          status?: string
          updated_at?: string
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_canonical_property_id_fkey"
            columns: ["canonical_property_id"]
            isOneToOne: false
            referencedRelation: "canonical_properties"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_user_id: string
        }
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_user_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          link_url: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          link_url?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          link_url?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          brokerage: string | null
          created_at: string
          email_verification_token: string | null
          email_verified: boolean
          first_name: string | null
          full_name: string | null
          id: string
          last_name: string | null
          license_brokerage: string | null
          license_full_name: string | null
          license_last_submitted_at: string | null
          license_number: string | null
          license_rejected_reason: string | null
          license_reviewed_at: string | null
          license_reviewed_by: string | null
          license_state_issued: string | null
          license_status: string
          license_verified_at: string | null
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
          seller_type: Database["public"]["Enums"]["seller_type"] | null
          service_areas: string | null
          status: string
          status_reason: string | null
          status_updated_at: string | null
          status_updated_by: string | null
          updated_at: string
          years_of_experience: number | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          brokerage?: string | null
          created_at?: string
          email_verification_token?: string | null
          email_verified?: boolean
          first_name?: string | null
          full_name?: string | null
          id: string
          last_name?: string | null
          license_brokerage?: string | null
          license_full_name?: string | null
          license_last_submitted_at?: string | null
          license_number?: string | null
          license_rejected_reason?: string | null
          license_reviewed_at?: string | null
          license_reviewed_by?: string | null
          license_state_issued?: string | null
          license_status?: string
          license_verified_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          seller_type?: Database["public"]["Enums"]["seller_type"] | null
          service_areas?: string | null
          status?: string
          status_reason?: string | null
          status_updated_at?: string | null
          status_updated_by?: string | null
          updated_at?: string
          years_of_experience?: number | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          brokerage?: string | null
          created_at?: string
          email_verification_token?: string | null
          email_verified?: boolean
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_name?: string | null
          license_brokerage?: string | null
          license_full_name?: string | null
          license_last_submitted_at?: string | null
          license_number?: string | null
          license_rejected_reason?: string | null
          license_reviewed_at?: string | null
          license_reviewed_by?: string | null
          license_state_issued?: string | null
          license_status?: string
          license_verified_at?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          seller_type?: Database["public"]["Enums"]["seller_type"] | null
          service_areas?: string | null
          status?: string
          status_reason?: string | null
          status_updated_at?: string | null
          status_updated_by?: string | null
          updated_at?: string
          years_of_experience?: number | null
        }
        Relationships: []
      }
      saved_listings: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_listings_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_feedback_reads: {
        Row: {
          feedback_id: string
          id: string
          read_at: string
          user_id: string
        }
        Insert: {
          feedback_id: string
          id?: string
          read_at?: string
          user_id: string
        }
        Update: {
          feedback_id?: string
          id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_feedback_reads_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "tour_feedback"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_invites: {
        Row: {
          accepted_at: string | null
          agent_user_id: string
          consumed_by_user_id: string | null
          created_at: string
          expires_at: string
          id: string
          last_sent_at: string | null
          listing_id: string
          reminder_count: number
          reminder_sent_at: string | null
          seller_email: string
          send_count: number
          status: string
          token: string
        }
        Insert: {
          accepted_at?: string | null
          agent_user_id: string
          consumed_by_user_id?: string | null
          created_at?: string
          expires_at: string
          id?: string
          last_sent_at?: string | null
          listing_id: string
          reminder_count?: number
          reminder_sent_at?: string | null
          seller_email: string
          send_count?: number
          status?: string
          token: string
        }
        Update: {
          accepted_at?: string | null
          agent_user_id?: string
          consumed_by_user_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          last_sent_at?: string | null
          listing_id?: string
          reminder_count?: number
          reminder_sent_at?: string | null
          seller_email?: string
          send_count?: number
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_invites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_listing_link_requests: {
        Row: {
          agent_user_id: string
          approved_at: string | null
          approved_by_user_id: string | null
          created_at: string
          declined_at: string | null
          declined_by_user_id: string | null
          expires_at: string
          id: string
          listing_id: string
          requested_at: string
          responded_at: string | null
          seller_email: string
          status: string
          token: string
          updated_at: string
        }
        Insert: {
          agent_user_id: string
          approved_at?: string | null
          approved_by_user_id?: string | null
          created_at?: string
          declined_at?: string | null
          declined_by_user_id?: string | null
          expires_at?: string
          id?: string
          listing_id: string
          requested_at?: string
          responded_at?: string | null
          seller_email: string
          status?: string
          token: string
          updated_at?: string
        }
        Update: {
          agent_user_id?: string
          approved_at?: string | null
          approved_by_user_id?: string | null
          created_at?: string
          declined_at?: string | null
          declined_by_user_id?: string | null
          expires_at?: string
          id?: string
          listing_id?: string
          requested_at?: string
          responded_at?: string | null
          seller_email?: string
          status?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_listing_link_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_feedback: {
        Row: {
          buyer_user_id: string
          created_at: string
          feeling: string
          id: string
          notes: string | null
          tour_request_id: string
        }
        Insert: {
          buyer_user_id: string
          created_at?: string
          feeling: string
          id?: string
          notes?: string | null
          tour_request_id: string
        }
        Update: {
          buyer_user_id?: string
          created_at?: string
          feeling?: string
          id?: string
          notes?: string | null
          tour_request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_feedback_tour_request_id_fkey"
            columns: ["tour_request_id"]
            isOneToOne: true
            referencedRelation: "tour_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_requests: {
        Row: {
          action_expires_at: string | null
          action_token: string | null
          active_proposal: Json | null
          agent_user_id: string
          alternate_date: string | null
          approved_option_index: number | null
          buyer_user_id: string
          canceled_at: string | null
          canceled_reason: string | null
          confirmed_end_at: string | null
          confirmed_start_at: string | null
          created_at: string
          decided_at: string | null
          decision_reason: string | null
          id: string
          listing_id: string
          message: string | null
          pending_action: string | null
          proposed_times: Json | null
          recipient_role: string | null
          requested_date: string
          requested_start_at: string | null
          requester_tz: string | null
          requester_tz_offset_minutes: number | null
          seller_decided_at: string | null
          status: string
          updated_at: string
          withdrawn_at: string | null
        }
        Insert: {
          action_expires_at?: string | null
          action_token?: string | null
          active_proposal?: Json | null
          agent_user_id: string
          alternate_date?: string | null
          approved_option_index?: number | null
          buyer_user_id: string
          canceled_at?: string | null
          canceled_reason?: string | null
          confirmed_end_at?: string | null
          confirmed_start_at?: string | null
          created_at?: string
          decided_at?: string | null
          decision_reason?: string | null
          id?: string
          listing_id: string
          message?: string | null
          pending_action?: string | null
          proposed_times?: Json | null
          recipient_role?: string | null
          requested_date: string
          requested_start_at?: string | null
          requester_tz?: string | null
          requester_tz_offset_minutes?: number | null
          seller_decided_at?: string | null
          status?: string
          updated_at?: string
          withdrawn_at?: string | null
        }
        Update: {
          action_expires_at?: string | null
          action_token?: string | null
          active_proposal?: Json | null
          agent_user_id?: string
          alternate_date?: string | null
          approved_option_index?: number | null
          buyer_user_id?: string
          canceled_at?: string | null
          canceled_reason?: string | null
          confirmed_end_at?: string | null
          confirmed_start_at?: string | null
          created_at?: string
          decided_at?: string | null
          decision_reason?: string | null
          id?: string
          listing_id?: string
          message?: string | null
          pending_action?: string | null
          proposed_times?: Json | null
          recipient_role?: string | null
          requested_date?: string
          requested_start_at?: string | null
          requester_tz?: string | null
          requester_tz_offset_minutes?: number | null
          seller_decided_at?: string | null
          status?: string
          updated_at?: string
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tour_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_message_state: {
        Row: {
          id: string
          last_opened_thread_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          last_opened_thread_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          last_opened_thread_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_message_state_last_opened_thread_id_fkey"
            columns: ["last_opened_thread_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_threads: {
        Row: {
          archived_at: string | null
          created_at: string
          id: string
          is_archived: boolean
          last_read_at: string | null
          thread_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          id?: string
          is_archived?: boolean
          last_read_at?: string | null
          thread_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          id?: string
          is_archived?: boolean
          last_read_at?: string | null
          thread_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_threads_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_representation_score: {
        Args: { p_listing_id: string }
        Returns: Json
      }
      check_buyer_tour_conflict: { Args: { p_start_at: string }; Returns: Json }
      check_tour_conflicts: {
        Args: {
          p_confirmed_end_at?: string
          p_confirmed_start_at: string
          p_tour_id: string
        }
        Returns: Json
      }
      expire_buyer_overlapping_requests: {
        Args: { p_confirmed_tour_id: string }
        Returns: number
      }
      finalize_pending_declines: {
        Args: never
        Returns: {
          agent_user_id: string
          buyer_user_id: string
          connection_id: string
        }[]
      }
      find_address_matches: {
        Args: {
          p_address_line1: string
          p_city: string
          p_state: string
          p_zip: string
        }
        Returns: {
          address_line1: string
          city: string
          id: string
          match_type: string
          state: string
          zip: string
        }[]
      }
      get_user_id_by_email: { Args: { lookup_email: string }; Returns: string }
      hide_thread_for_me: { Args: { p_thread_id: string }; Returns: Json }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      is_email_verified: { Args: never; Returns: boolean }
      link_seller_to_listing: {
        Args: { p_listing_id: string; p_seller_email: string }
        Returns: Json
      }
      normalize_address: {
        Args: {
          p_address_line1: string
          p_city: string
          p_state: string
          p_zip: string
        }
        Returns: string
      }
      review_agent_license: {
        Args: {
          p_decision: string
          p_rejected_reason?: string
          p_reviewer_id?: string
          p_submission_id: string
        }
        Returns: Json
      }
      select_default_representation: {
        Args: { p_canonical_property_id: string }
        Returns: Json
      }
      set_last_opened_thread: {
        Args: { p_thread_id: string }
        Returns: undefined
      }
      unhide_thread_for_me: { Args: { p_thread_id: string }; Returns: Json }
    }
    Enums: {
      app_role: "buyer" | "agent" | "seller"
      seller_type: "listing_agent" | "for_sale_by_owner"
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
      app_role: ["buyer", "agent", "seller"],
      seller_type: ["listing_agent", "for_sale_by_owner"],
    },
  },
} as const
