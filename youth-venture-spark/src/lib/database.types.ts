export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      group_categories: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      groups: {
        Row: {
          id: string;
          name: string;
          category_id: string;
          description: string | null;
          email_domain_rule: string | null;
          is_open_for_applications: boolean | null;
          parent_group_id: string | null;
          require_email_domain: boolean | null;
          whatsapp_link: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          category_id: string;
          description?: string | null;
          email_domain_rule?: string | null;
          is_open_for_applications?: boolean | null;
          parent_group_id?: string | null;
          require_email_domain?: boolean | null;
          whatsapp_link?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          category_id?: string;
          description?: string | null;
          email_domain_rule?: string | null;
          is_open_for_applications?: boolean | null;
          parent_group_id?: string | null;
          require_email_domain?: boolean | null;
          whatsapp_link?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "groups_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "group_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      group_members: {
        Row: {
          id: string;
          group_id: string;
          user_id: string;
          role: string;
          status: string;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          group_id: string;
          user_id: string;
          role?: string;
          status?: string;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          group_id?: string;
          user_id?: string;
          role?: string;
          status?: string;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "group_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      event_groups: {
        Row: {
          event_id: string;
          group_id: string;
        };
        Insert: {
          event_id: string;
          group_id: string;
        };
        Update: {
          event_id?: string;
          group_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_groups_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_groups_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
        ];
      };
      course_groups: {
        Row: {
          course_id: string;
          group_id: string;
        };
        Insert: {
          course_id: string;
          group_id: string;
        };
        Update: {
          course_id?: string;
          group_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "course_groups_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "course_groups_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
        ];
      };
      announcements: {
        Row: {
          audience: string;
          body: string;
          created_at: string;
          created_by: string | null;
          expires_at: string | null;
          id: string;
          is_active: boolean;
          target_group_id: string | null;
          title: string;
        };
        Insert: {
          audience?: string;
          body: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          target_group_id?: string | null;
          title: string;
        };
        Update: {
          audience?: string;
          body?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          target_group_id?: string | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "announcements_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          created_at: string;
          details: Json | null;
          entity_id: string | null;
          entity_type: string;
          id: string;
          user_id: string | null;
        };
        Insert: {
          action: string;
          created_at?: string;
          details?: Json | null;
          entity_id?: string | null;
          entity_type: string;
          id?: string;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          created_at?: string;
          details?: Json | null;
          entity_id?: string | null;
          entity_type?: string;
          id?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      banners: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          image_url: string | null;
          is_active: boolean;
          link_url: string | null;
          order_index: number;
          placement: string;
          subtitle: string | null;
          title: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          link_url?: string | null;
          order_index?: number;
          placement?: string;
          subtitle?: string | null;
          title: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          link_url?: string | null;
          order_index?: number;
          placement?: string;
          subtitle?: string | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "banners_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      blog_posts: {
        Row: {
          author_id: string | null;
          body: string;
          category: string;
          cover_image_url: string | null;
          created_at: string;
          excerpt: string | null;
          id: string;
          is_published: boolean;
          published_at: string | null;
          slug: string;
          title: string;
        };
        Insert: {
          author_id?: string | null;
          body: string;
          category?: string;
          cover_image_url?: string | null;
          created_at?: string;
          excerpt?: string | null;
          id?: string;
          is_published?: boolean;
          published_at?: string | null;
          slug: string;
          title: string;
        };
        Update: {
          author_id?: string | null;
          body?: string;
          category?: string;
          cover_image_url?: string | null;
          created_at?: string;
          excerpt?: string | null;
          id?: string;
          is_published?: boolean;
          published_at?: string | null;
          slug?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "blog_posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      certificate_templates: {
        Row: {
          certificate_type: string;
          footer_text: string;
          signatory_name: string;
          signatory_title: string;
          updated_at: string;
        };
        Insert: {
          certificate_type: string;
          footer_text?: string;
          signatory_name?: string;
          signatory_title?: string;
          updated_at?: string;
        };
        Update: {
          certificate_type?: string;
          footer_text?: string;
          signatory_name?: string;
          signatory_title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      certificates: {
        Row: {
          certificate_number: string;
          certificate_type: string;
          id: string;
          issued_at: string;
          reference_id: string;
          user_id: string;
          verification_url: string;
        };
        Insert: {
          certificate_number: string;
          certificate_type: string;
          id?: string;
          issued_at?: string;
          reference_id: string;
          user_id: string;
          verification_url: string;
        };
        Update: {
          certificate_number?: string;
          certificate_type?: string;
          id?: string;
          issued_at?: string;
          reference_id?: string;
          user_id?: string;
          verification_url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "certificates_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      cohorts: {
        Row: {
          course_id: string;
          created_at: string;
          created_by: string;
          end_date: string;
          id: string;
          is_active: boolean;
          name: string;
          start_date: string;
        };
        Insert: {
          course_id: string;
          created_at?: string;
          created_by: string;
          end_date: string;
          id?: string;
          is_active?: boolean;
          name: string;
          start_date: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          created_by?: string;
          end_date?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          start_date?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cohorts_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cohorts_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      complementor_profiles: {
        Row: {
          approval_status: string;
          complementor_type: string | null;
          contact_person: string;
          created_at: string;
          eligibility_criteria: string | null;
          id: string;
          org_type: string;
          organization_name: string;
          sector_focus: string[];
          user_id: string;
          verification_notes: string | null;
          website_url: string | null;
        };
        Insert: {
          approval_status?: string;
          complementor_type?: string | null;
          contact_person: string;
          created_at?: string;
          eligibility_criteria?: string | null;
          id?: string;
          org_type: string;
          organization_name: string;
          sector_focus: string[];
          user_id: string;
          verification_notes?: string | null;
          website_url?: string | null;
        };
        Update: {
          approval_status?: string;
          complementor_type?: string | null;
          contact_person?: string;
          created_at?: string;
          eligibility_criteria?: string | null;
          id?: string;
          org_type?: string;
          organization_name?: string;
          sector_focus?: string[];
          user_id?: string;
          verification_notes?: string | null;
          website_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "complementor_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      connections: {
        Row: {
          addressee_id: string;
          created_at: string;
          id: string;
          requester_id: string;
          responded_at: string | null;
          status: string;
        };
        Insert: {
          addressee_id: string;
          created_at?: string;
          id?: string;
          requester_id: string;
          responded_at?: string | null;
          status?: string;
        };
        Update: {
          addressee_id?: string;
          created_at?: string;
          id?: string;
          requester_id?: string;
          responded_at?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "connections_addressee_id_fkey";
            columns: ["addressee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "connections_requester_id_fkey";
            columns: ["requester_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      course_enrollments: {
        Row: {
          completed_at: string | null;
          course_id: string;
          enrolled_at: string;
          id: string;
          progress_percentage: number;
          status: string;
          user_id: string;
        };
        Insert: {
          completed_at?: string | null;
          course_id: string;
          enrolled_at?: string;
          id?: string;
          progress_percentage?: number;
          status?: string;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          course_id?: string;
          enrolled_at?: string;
          id?: string;
          progress_percentage?: number;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "course_enrollments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      course_lessons: {
        Row: {
          content_body: string | null;
          content_type: string;
          created_at: string;
          id: string;
          media_url: string | null;
          module_id: string;
          order_index: number;
          title: string;
        };
        Insert: {
          content_body?: string | null;
          content_type: string;
          created_at?: string;
          id?: string;
          media_url?: string | null;
          module_id: string;
          order_index: number;
          title: string;
        };
        Update: {
          content_body?: string | null;
          content_type?: string;
          created_at?: string;
          id?: string;
          media_url?: string | null;
          module_id?: string;
          order_index?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "course_lessons_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "course_modules";
            referencedColumns: ["id"];
          },
        ];
      };
      course_modules: {
        Row: {
          course_id: string;
          created_at: string;
          id: string;
          order_index: number;
          title: string;
        };
        Insert: {
          course_id: string;
          created_at?: string;
          id?: string;
          order_index: number;
          title: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          id?: string;
          order_index?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      course_payments: {
        Row: {
          admin_notes: string | null;
          amount: number;
          course_id: string;
          id: string;
          method: string;
          reference: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string;
          submitted_at: string;
          user_id: string;
        };
        Insert: {
          admin_notes?: string | null;
          amount: number;
          course_id: string;
          id?: string;
          method: string;
          reference: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          submitted_at?: string;
          user_id: string;
        };
        Update: {
          admin_notes?: string | null;
          amount?: number;
          course_id?: string;
          id?: string;
          method?: string;
          reference?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          submitted_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "course_payments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "course_payments_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "course_payments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      course_pricing_rules: {
        Row: {
          course_id: string;
          created_at: string | null;
          discount_percentage: number | null;
          group_id: string;
          id: string;
          override_price: number | null;
        };
        Insert: {
          course_id: string;
          created_at?: string | null;
          discount_percentage?: number | null;
          group_id: string;
          id?: string;
          override_price?: number | null;
        };
        Update: {
          course_id?: string;
          created_at?: string | null;
          discount_percentage?: number | null;
          group_id?: string;
          id?: string;
          override_price?: number | null;
        };
        Relationships: [];
      };
      courses: {
        Row: {
          access_type: string | null;
          approval_status: string;
          bank_instructions: string | null;
          category: string | null;
          cohort_tag: string | null;
          cover_image_url: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          discount_ends_at: string | null;
          discount_percent: number | null;
          effective_price: number | null;
          estimated_minutes: number | null;
          free_for_institution_status: string[];
          id: string;
          instructor_name: string | null;
          instructor_title: string | null;
          is_published: boolean;
          learning_outcomes: string[];
          level: string | null;
          max_quiz_attempts: number | null;
          mpesa_instructions: string | null;
          pass_mark_percentage: number;
          payment_methods: string[];
          prerequisites: string | null;
          price_amount: number | null;
          pricing_type: string;
          recommended_stage: string[];
          sector: string | null;
          summary: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          access_type?: string | null;
          approval_status?: string;
          bank_instructions?: string | null;
          category?: string | null;
          cohort_tag?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          discount_ends_at?: string | null;
          discount_percent?: number | null;
          effective_price?: number | null;
          estimated_minutes?: number | null;
          free_for_institution_status?: string[];
          id?: string;
          instructor_name?: string | null;
          instructor_title?: string | null;
          is_published?: boolean;
          learning_outcomes?: string[];
          level?: string | null;
          max_quiz_attempts?: number | null;
          mpesa_instructions?: string | null;
          pass_mark_percentage?: number;
          payment_methods?: string[];
          prerequisites?: string | null;
          price_amount?: number | null;
          pricing_type?: string;
          recommended_stage?: string[];
          sector?: string | null;
          summary?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          access_type?: string | null;
          approval_status?: string;
          bank_instructions?: string | null;
          category?: string | null;
          cohort_tag?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          discount_ends_at?: string | null;
          discount_percent?: number | null;
          effective_price?: number | null;
          estimated_minutes?: number | null;
          free_for_institution_status?: string[];
          id?: string;
          instructor_name?: string | null;
          instructor_title?: string | null;
          is_published?: boolean;
          learning_outcomes?: string[];
          level?: string | null;
          max_quiz_attempts?: number | null;
          mpesa_instructions?: string | null;
          pass_mark_percentage?: number;
          payment_methods?: string[];
          prerequisites?: string | null;
          price_amount?: number | null;
          pricing_type?: string;
          recommended_stage?: string[];
          sector?: string | null;
          summary?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "courses_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      demo_days: {
        Row: {
          course_id: string;
          created_at: string;
          event_id: string | null;
          id: string;
          mentee_id: string;
          mentor_id: string;
          status: string;
        };
        Insert: {
          course_id: string;
          created_at?: string;
          event_id?: string | null;
          id?: string;
          mentee_id: string;
          mentor_id: string;
          status?: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          event_id?: string | null;
          id?: string;
          mentee_id?: string;
          mentor_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "demo_days_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "demo_days_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "demo_days_mentee_id_fkey";
            columns: ["mentee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "demo_days_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      email_change_requests: {
        Row: {
          admin_reason: string | null;
          created_at: string;
          id: string;
          requested_email: string;
          status: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          admin_reason?: string | null;
          created_at?: string;
          id?: string;
          requested_email: string;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          admin_reason?: string | null;
          created_at?: string;
          id?: string;
          requested_email?: string;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "email_change_requests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      email_outbox: {
        Row: {
          attempts: number;
          body_text: string;
          created_at: string;
          id: string;
          last_error: string | null;
          link_path: string | null;
          notification_id: string | null;
          recipient_email: string;
          scheduled_for: string;
          sent_at: string | null;
          status: string;
          subject: string;
          user_id: string;
        };
        Insert: {
          attempts?: number;
          body_text: string;
          created_at?: string;
          id?: string;
          last_error?: string | null;
          link_path?: string | null;
          notification_id?: string | null;
          recipient_email: string;
          scheduled_for?: string;
          sent_at?: string | null;
          status?: string;
          subject: string;
          user_id: string;
        };
        Update: {
          attempts?: number;
          body_text?: string;
          created_at?: string;
          id?: string;
          last_error?: string | null;
          link_path?: string | null;
          notification_id?: string | null;
          recipient_email?: string;
          scheduled_for?: string;
          sent_at?: string | null;
          status?: string;
          subject?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "email_outbox_notification_id_fkey";
            columns: ["notification_id"];
            isOneToOne: false;
            referencedRelation: "notifications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "email_outbox_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      event_checkin_secrets: {
        Row: {
          created_at: string;
          event_id: string;
          secret: string;
        };
        Insert: {
          created_at?: string;
          event_id: string;
          secret?: string;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          secret?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_checkin_secrets_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: true;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      event_feedback: {
        Row: {
          event_id: string;
          feedback_text: string | null;
          id: string;
          rating: number;
          submitted_at: string;
          user_id: string;
        };
        Insert: {
          event_id: string;
          feedback_text?: string | null;
          id?: string;
          rating: number;
          submitted_at?: string;
          user_id: string;
        };
        Update: {
          event_id?: string;
          feedback_text?: string | null;
          id?: string;
          rating?: number;
          submitted_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_feedback_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_feedback_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      event_registrations: {
        Row: {
          attended: boolean;
          checkin_time: string | null;
          event_id: string;
          id: string;
          registered_at: string;
          user_id: string;
        };
        Insert: {
          attended?: boolean;
          checkin_time?: string | null;
          event_id: string;
          id?: string;
          registered_at?: string;
          user_id: string;
        };
        Update: {
          attended?: boolean;
          checkin_time?: string | null;
          event_id?: string;
          id?: string;
          registered_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_registrations_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      event_resources: {
        Row: {
          created_at: string;
          event_id: string;
          file_url: string;
          id: string;
          title: string;
          uploaded_by: string | null;
        };
        Insert: {
          created_at?: string;
          event_id: string;
          file_url: string;
          id?: string;
          title: string;
          uploaded_by?: string | null;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          file_url?: string;
          id?: string;
          title?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "event_resources_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_resources_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      events: {
        Row: {
          bank_instructions: string | null;
          capacity: number | null;
          certificate_eligible: boolean;
          cohort_name: string | null;
          cover_image_url: string | null;
          created_at: string;
          created_by: string | null;
          delivery_mode: string;
          description: string | null;
          end_time: string;
          event_type: string | null;
          facilitator_name: string | null;
          facilitator_title: string | null;
          free_for_institution_status: string[];
          id: string;
          is_published: boolean;
          meeting_link: string | null;
          mpesa_instructions: string | null;
          payment_methods: string[];
          price_amount: number | null;
          pricing_type: string;
          registration_deadline: string | null;
          start_time: string;
          summary: string | null;
          title: string;
          venue_address: string | null;
          venue_name: string | null;
          status: string | null;
          check_in_code: string | null;
          rescheduled_date: string | null;
        };
        Insert: {
          bank_instructions?: string | null;
          capacity?: number | null;
          certificate_eligible?: boolean;
          cohort_name?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          delivery_mode: string;
          description?: string | null;
          end_time: string;
          event_type?: string | null;
          facilitator_name?: string | null;
          facilitator_title?: string | null;
          free_for_institution_status?: string[];
          id?: string;
          is_published?: boolean;
          meeting_link?: string | null;
          mpesa_instructions?: string | null;
          payment_methods?: string[];
          price_amount?: number | null;
          pricing_type?: string;
          registration_deadline?: string | null;
          start_time: string;
          summary?: string | null;
          title: string;
          venue_address?: string | null;
          venue_name?: string | null;
          status?: string | null;
          check_in_code?: string | null;
          rescheduled_date?: string | null;
        };
        Update: {
          bank_instructions?: string | null;
          capacity?: number | null;
          certificate_eligible?: boolean;
          cohort_name?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          delivery_mode?: string;
          description?: string | null;
          end_time?: string;
          event_type?: string | null;
          facilitator_name?: string | null;
          facilitator_title?: string | null;
          free_for_institution_status?: string[];
          id?: string;
          is_published?: boolean;
          meeting_link?: string | null;
          mpesa_instructions?: string | null;
          payment_methods?: string[];
          price_amount?: number | null;
          pricing_type?: string;
          registration_deadline?: string | null;
          start_time?: string;
          summary?: string | null;
          title?: string;
          venue_address?: string | null;
          venue_name?: string | null;
          status?: string | null;
          check_in_code?: string | null;
          rescheduled_date?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "events_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      event_stakeholders: {
        Row: {
          created_at: string;
          event_id: string;
          id: string;
          logo_url: string | null;
          name: string;
          sort_order: number;
          type: string;
          website_url: string | null;
        };
        Insert: {
          created_at?: string;
          event_id: string;
          id?: string;
          logo_url?: string | null;
          name: string;
          sort_order?: number;
          type?: string;
          website_url?: string | null;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          id?: string;
          logo_url?: string | null;
          name?: string;
          sort_order?: number;
          type?: string;
          website_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "event_stakeholders_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      event_reminders_sent: {
        Row: {
          event_id: string;
          id: string;
          reminder_type: string;
          sent_at: string;
          user_id: string;
        };
        Insert: {
          event_id: string;
          id?: string;
          reminder_type: string;
          sent_at?: string;
          user_id: string;
        };
        Update: {
          event_id?: string;
          id?: string;
          reminder_type?: string;
          sent_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_reminders_sent_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      faqs: {
        Row: {
          answer: string;
          category: string;
          created_at: string;
          id: string;
          is_published: boolean;
          order_index: number;
          question: string;
        };
        Insert: {
          answer: string;
          category?: string;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          order_index?: number;
          question: string;
        };
        Update: {
          answer?: string;
          category?: string;
          created_at?: string;
          id?: string;
          is_published?: boolean;
          order_index?: number;
          question?: string;
        };
        Relationships: [];
      };
      forum_members: {
        Row: {
          forum_id: string;
          id: string;
          joined_at: string;
          role: string;
          user_id: string;
        };
        Insert: {
          forum_id: string;
          id?: string;
          joined_at?: string;
          role?: string;
          user_id: string;
        };
        Update: {
          forum_id?: string;
          id?: string;
          joined_at?: string;
          role?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "forum_members_forum_id_fkey";
            columns: ["forum_id"];
            isOneToOne: false;
            referencedRelation: "forums";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "forum_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      forum_post_mentions: {
        Row: {
          created_at: string;
          id: string;
          mentioned_user_id: string;
          post_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          mentioned_user_id: string;
          post_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          mentioned_user_id?: string;
          post_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "forum_post_mentions_mentioned_user_id_fkey";
            columns: ["mentioned_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "forum_post_mentions_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "forum_posts";
            referencedColumns: ["id"];
          },
        ];
      };
      forum_post_reactions: {
        Row: {
          created_at: string;
          id: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "forum_post_reactions_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "forum_posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "forum_post_reactions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      forum_posts: {
        Row: {
          attachment_url: string | null;
          author_id: string;
          content: string;
          created_at: string;
          forum_id: string;
          id: string;
          parent_post_id: string | null;
        };
        Insert: {
          attachment_url?: string | null;
          author_id: string;
          content: string;
          created_at?: string;
          forum_id: string;
          id?: string;
          parent_post_id?: string | null;
        };
        Update: {
          attachment_url?: string | null;
          author_id?: string;
          content?: string;
          created_at?: string;
          forum_id?: string;
          id?: string;
          parent_post_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "forum_posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "forum_posts_forum_id_fkey";
            columns: ["forum_id"];
            isOneToOne: false;
            referencedRelation: "forums";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "forum_posts_parent_post_id_fkey";
            columns: ["parent_post_id"];
            isOneToOne: false;
            referencedRelation: "forum_posts";
            referencedColumns: ["id"];
          },
        ];
      };
      forums: {
        Row: {
          category: string;
          created_at: string;
          description: string | null;
          id: string;
          is_private: boolean;
          title: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_private?: boolean;
          title: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_private?: boolean;
          title?: string;
        };
        Relationships: [];
      };
      incubation_milestones: {
        Row: {
          created_at: string;
          id: string;
          program_id: string;
          required_output_description: string;
          stage_name: string;
          stage_number: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          program_id: string;
          required_output_description: string;
          stage_name: string;
          stage_number: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          program_id?: string;
          required_output_description?: string;
          stage_name?: string;
          stage_number?: number;
        };
        Relationships: [
          {
            foreignKeyName: "incubation_milestones_program_id_fkey";
            columns: ["program_id"];
            isOneToOne: false;
            referencedRelation: "incubation_programs";
            referencedColumns: ["id"];
          },
        ];
      };
      incubation_programs: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          title: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          title: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          title?: string;
        };
        Relationships: [];
      };
      incubation_submissions: {
        Row: {
          created_at: string;
          id: string;
          mentor_notes: string | null;
          mentor_recommendations: string | null;
          milestone_id: string;
          status: string;
          submission_file_url: string | null;
          validated_at: string | null;
          venture_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          mentor_notes?: string | null;
          mentor_recommendations?: string | null;
          milestone_id: string;
          status?: string;
          submission_file_url?: string | null;
          validated_at?: string | null;
          venture_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          mentor_notes?: string | null;
          mentor_recommendations?: string | null;
          milestone_id?: string;
          status?: string;
          submission_file_url?: string | null;
          validated_at?: string | null;
          venture_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "incubation_submissions_milestone_id_fkey";
            columns: ["milestone_id"];
            isOneToOne: false;
            referencedRelation: "incubation_milestones";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "incubation_submissions_venture_id_fkey";
            columns: ["venture_id"];
            isOneToOne: false;
            referencedRelation: "ventures";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_completions: {
        Row: {
          completed_at: string;
          id: string;
          lesson_id: string;
          user_id: string;
        };
        Insert: {
          completed_at?: string;
          id?: string;
          lesson_id: string;
          user_id: string;
        };
        Update: {
          completed_at?: string;
          id?: string;
          lesson_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_completions_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "course_lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_completions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      marketplace_inquiries: {
        Row: {
          created_at: string;
          id: string;
          listing_id: string;
          message: string;
          sender_email: string;
          sender_name: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          listing_id: string;
          message: string;
          sender_email: string;
          sender_name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          listing_id?: string;
          message?: string;
          sender_email?: string;
          sender_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "marketplace_inquiries_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "marketplace_listings";
            referencedColumns: ["id"];
          },
        ];
      };
      marketplace_listings: {
        Row: {
          approval_status: string;
          availability: string;
          category: string;
          clicks_count: number;
          created_at: string;
          description: string | null;
          external_redirect_url: string | null;
          id: string;
          image_urls: string[] | null;
          price_indicator: string | null;
          title: string;
          venture_id: string;
          views_count: number;
        };
        Insert: {
          approval_status?: string;
          availability?: string;
          category: string;
          clicks_count?: number;
          created_at?: string;
          description?: string | null;
          external_redirect_url?: string | null;
          id?: string;
          image_urls?: string[] | null;
          price_indicator?: string | null;
          title: string;
          venture_id: string;
          views_count?: number;
        };
        Update: {
          approval_status?: string;
          availability?: string;
          category?: string;
          clicks_count?: number;
          created_at?: string;
          description?: string | null;
          external_redirect_url?: string | null;
          id?: string;
          image_urls?: string[] | null;
          price_indicator?: string | null;
          title?: string;
          venture_id?: string;
          views_count?: number;
        };
        Relationships: [
          {
            foreignKeyName: "marketplace_listings_venture_id_fkey";
            columns: ["venture_id"];
            isOneToOne: false;
            referencedRelation: "ventures";
            referencedColumns: ["id"];
          },
        ];
      };
      me_records: {
        Row: {
          id: string;
          jobs_created: number | null;
          recorded_at: string;
          reference_id: string | null;
          reference_type: string | null;
          revenue_milestone_kes: number | null;
          survey_responses: Json | null;
          survey_type: string;
          user_id: string;
          venture_id: string | null;
        };
        Insert: {
          id?: string;
          jobs_created?: number | null;
          recorded_at?: string;
          reference_id?: string | null;
          reference_type?: string | null;
          revenue_milestone_kes?: number | null;
          survey_responses?: Json | null;
          survey_type: string;
          user_id: string;
          venture_id?: string | null;
        };
        Update: {
          id?: string;
          jobs_created?: number | null;
          recorded_at?: string;
          reference_id?: string | null;
          reference_type?: string | null;
          revenue_milestone_kes?: number | null;
          survey_responses?: Json | null;
          survey_type?: string;
          user_id?: string;
          venture_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "me_records_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "me_records_venture_id_fkey";
            columns: ["venture_id"];
            isOneToOne: false;
            referencedRelation: "ventures";
            referencedColumns: ["id"];
          },
        ];
      };
      mentor_profiles: {
        Row: {
          approval_status: string;
          created_at: string;
          expertise: string[];
          id: string;
          industry_sectors: string[];
          mentorship_capacity: number;
          user_id: string;
          years_experience: number;
        };
        Insert: {
          approval_status?: string;
          created_at?: string;
          expertise: string[];
          id?: string;
          industry_sectors: string[];
          mentorship_capacity?: number;
          user_id: string;
          years_experience: number;
        };
        Update: {
          approval_status?: string;
          created_at?: string;
          expertise?: string[];
          id?: string;
          industry_sectors?: string[];
          mentorship_capacity?: number;
          user_id?: string;
          years_experience?: number;
        };
        Relationships: [
          {
            foreignKeyName: "mentor_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      mentorship_documents: {
        Row: {
          created_at: string;
          file_name: string;
          file_path: string;
          id: string;
          match_id: string;
          uploaded_by: string | null;
        };
        Insert: {
          created_at?: string;
          file_name: string;
          file_path: string;
          id?: string;
          match_id: string;
          uploaded_by?: string | null;
        };
        Update: {
          created_at?: string;
          file_name?: string;
          file_path?: string;
          id?: string;
          match_id?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "mentorship_documents_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "mentorship_matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "mentorship_documents_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      mentorship_escalations: {
        Row: {
          admin_notes: string | null;
          created_at: string;
          id: string;
          match_id: string;
          raised_by: string;
          reason: string;
          resolved_at: string | null;
          resolved_by: string | null;
          status: string;
        };
        Insert: {
          admin_notes?: string | null;
          created_at?: string;
          id?: string;
          match_id: string;
          raised_by: string;
          reason: string;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: string;
        };
        Update: {
          admin_notes?: string | null;
          created_at?: string;
          id?: string;
          match_id?: string;
          raised_by?: string;
          reason?: string;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mentorship_escalations_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "mentorship_matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "mentorship_escalations_raised_by_fkey";
            columns: ["raised_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "mentorship_escalations_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      mentorship_matches: {
        Row: {
          admin_notes: string | null;
          created_at: string;
          goals: string | null;
          id: string;
          mentee_id: string;
          mentor_id: string | null;
          pathway: string;
          selected_for_demo_day: boolean;
          status: string;
          venture_id: string | null;
        };
        Insert: {
          admin_notes?: string | null;
          created_at?: string;
          goals?: string | null;
          id?: string;
          mentee_id: string;
          mentor_id?: string | null;
          pathway: string;
          selected_for_demo_day?: boolean;
          status?: string;
          venture_id?: string | null;
        };
        Update: {
          admin_notes?: string | null;
          created_at?: string;
          goals?: string | null;
          id?: string;
          mentee_id?: string;
          mentor_id?: string | null;
          pathway?: string;
          selected_for_demo_day?: boolean;
          status?: string;
          venture_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "mentorship_matches_mentee_id_fkey";
            columns: ["mentee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "mentorship_matches_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "mentorship_matches_venture_id_fkey";
            columns: ["venture_id"];
            isOneToOne: false;
            referencedRelation: "ventures";
            referencedColumns: ["id"];
          },
        ];
      };
      mentorship_sessions: {
        Row: {
          action_items: string | null;
          created_at: string;
          id: string;
          match_id: string;
          meeting_link: string | null;
          mentee_feedback: string | null;
          mentor_feedback: string | null;
          notes: string | null;
          scheduled_at: string;
          status: string;
        };
        Insert: {
          action_items?: string | null;
          created_at?: string;
          id?: string;
          match_id: string;
          meeting_link?: string | null;
          mentee_feedback?: string | null;
          mentor_feedback?: string | null;
          notes?: string | null;
          scheduled_at: string;
          status?: string;
        };
        Update: {
          action_items?: string | null;
          created_at?: string;
          id?: string;
          match_id?: string;
          meeting_link?: string | null;
          mentee_feedback?: string | null;
          mentor_feedback?: string | null;
          notes?: string | null;
          scheduled_at?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mentorship_sessions_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "mentorship_matches";
            referencedColumns: ["id"];
          },
        ];
      };
      moderation_reports: {
        Row: {
          created_at: string;
          entity_id: string;
          entity_type: string;
          id: string;
          reason: string;
          reported_by: string;
          status: string;
        };
        Insert: {
          created_at?: string;
          entity_id: string;
          entity_type: string;
          id?: string;
          reason: string;
          reported_by: string;
          status?: string;
        };
        Update: {
          created_at?: string;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          reason?: string;
          reported_by?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "moderation_reports_reported_by_fkey";
            columns: ["reported_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      nav_items: {
        Row: {
          created_at: string;
          icon: string;
          id: string;
          is_active: boolean;
          label: string;
          nav_group: string;
          order_index: number;
          path: string;
          permission: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          created_at?: string;
          icon: string;
          id?: string;
          is_active?: boolean;
          label: string;
          nav_group: string;
          order_index?: number;
          path: string;
          permission?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string;
          icon?: string;
          id?: string;
          is_active?: boolean;
          label?: string;
          nav_group?: string;
          order_index?: number;
          path?: string;
          permission?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "nav_items_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_preferences: {
        Row: {
          email_enabled: boolean;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          email_enabled?: boolean;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          email_enabled?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          link_path: string | null;
          read_at: string | null;
          title: string;
          type: string;
          user_id: string;
        };
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          link_path?: string | null;
          read_at?: string | null;
          title: string;
          type: string;
          user_id: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          link_path?: string | null;
          read_at?: string | null;
          title?: string;
          type?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      opportunities: {
        Row: {
          approval_status: string;
          complementor_id: string;
          created_at: string;
          deadline: string;
          description: string;
          eligibility_criteria: string | null;
          id: string;
          is_featured: boolean;
          opportunity_type: string;
          title: string;
        };
        Insert: {
          approval_status?: string;
          complementor_id: string;
          created_at?: string;
          deadline: string;
          description: string;
          eligibility_criteria?: string | null;
          id?: string;
          is_featured?: boolean;
          opportunity_type?: string;
          title: string;
        };
        Update: {
          approval_status?: string;
          complementor_id?: string;
          created_at?: string;
          deadline?: string;
          description?: string;
          eligibility_criteria?: string | null;
          id?: string;
          is_featured?: boolean;
          opportunity_type?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunities_complementor_id_fkey";
            columns: ["complementor_id"];
            isOneToOne: false;
            referencedRelation: "complementor_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      opportunity_applications: {
        Row: {
          applicant_id: string;
          applied_at: string;
          contact_shared_at: string | null;
          id: string;
          opportunity_id: string;
          status: string;
          venture_id: string;
        };
        Insert: {
          applicant_id: string;
          applied_at?: string;
          contact_shared_at?: string | null;
          id?: string;
          opportunity_id: string;
          status?: string;
          venture_id: string;
        };
        Update: {
          applicant_id?: string;
          applied_at?: string;
          contact_shared_at?: string | null;
          id?: string;
          opportunity_id?: string;
          status?: string;
          venture_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunity_applications_applicant_id_fkey";
            columns: ["applicant_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "opportunity_applications_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "opportunity_applications_venture_id_fkey";
            columns: ["venture_id"];
            isOneToOne: false;
            referencedRelation: "ventures";
            referencedColumns: ["id"];
          },
        ];
      };
      permissions: {
        Row: {
          id: number;
          name: string;
        };
        Insert: {
          id?: number;
          name: string;
        };
        Update: {
          id?: number;
          name?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          age_range: string | null;
          county_location: string | null;
          created_at: string;
          data_consent: boolean;
          data_consent_at: string | null;
          disability_support_need: string | null;
          founder_admission_paid: boolean | null;
          full_name: string;
          gender: string | null;
          has_paid_admission: boolean;
          id: string;
          institution_status: string | null;
          is_active: boolean;
          onboarded: boolean;
          phone: string | null;
          profile_photo_url: string | null;
          story_consent: boolean;
          story_consent_at: string | null;
          updated_at: string;
        };
        Insert: {
          age_range?: string | null;
          county_location?: string | null;
          created_at?: string;
          data_consent?: boolean;
          data_consent_at?: string | null;
          disability_support_need?: string | null;
          founder_admission_paid?: boolean | null;
          full_name: string;
          gender?: string | null;
          has_paid_admission?: boolean;
          id: string;
          institution_status?: string | null;
          is_active?: boolean;
          onboarded?: boolean;
          phone?: string | null;
          profile_photo_url?: string | null;
          story_consent?: boolean;
          story_consent_at?: string | null;
          updated_at?: string;
        };
        Update: {
          age_range?: string | null;
          county_location?: string | null;
          created_at?: string;
          data_consent?: boolean;
          data_consent_at?: string | null;
          disability_support_need?: string | null;
          founder_admission_paid?: boolean | null;
          full_name?: string;
          gender?: string | null;
          has_paid_admission?: boolean;
          id?: string;
          institution_status?: string | null;
          is_active?: boolean;
          onboarded?: boolean;
          phone?: string | null;
          profile_photo_url?: string | null;
          story_consent?: boolean;
          story_consent_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      quiz_attempts: {
        Row: {
          answers: Json;
          attempt_no: number;
          course_id: string;
          id: string;
          passed: boolean;
          quiz_id: string;
          score_percentage: number;
          submitted_at: string;
          user_id: string;
        };
        Insert: {
          answers: Json;
          attempt_no: number;
          course_id: string;
          id?: string;
          passed: boolean;
          quiz_id: string;
          score_percentage: number;
          submitted_at?: string;
          user_id: string;
        };
        Update: {
          answers?: Json;
          attempt_no?: number;
          course_id?: string;
          id?: string;
          passed?: boolean;
          quiz_id?: string;
          score_percentage?: number;
          submitted_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "course_quiz_summary";
            referencedColumns: ["quiz_id"];
          },
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_attempts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      quizzes: {
        Row: {
          course_id: string;
          created_at: string;
          id: string;
          pass_mark: number;
          questions_json: Json;
          title: string;
        };
        Insert: {
          course_id: string;
          created_at?: string;
          id?: string;
          pass_mark?: number;
          questions_json: Json;
          title: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          id?: string;
          pass_mark?: number;
          questions_json?: Json;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quizzes_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      resources: {
        Row: {
          category: string;
          created_at: string;
          file_url: string;
          id: string;
          is_published: boolean;
          sdg_tags: string[] | null;
          sector_tags: string[] | null;
          title: string;
          uploaded_by: string | null;
        };
        Insert: {
          category: string;
          created_at?: string;
          file_url: string;
          id?: string;
          is_published?: boolean;
          sdg_tags?: string[] | null;
          sector_tags?: string[] | null;
          title: string;
          uploaded_by?: string | null;
        };
        Update: {
          category?: string;
          created_at?: string;
          file_url?: string;
          id?: string;
          is_published?: boolean;
          sdg_tags?: string[] | null;
          sector_tags?: string[] | null;
          title?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "resources_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      role_applications: {
        Row: {
          answers: Json;
          applicant_subtype: string | null;
          applied_role: string;
          created_at: string;
          id: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string;
          user_id: string;
        };
        Insert: {
          answers?: Json;
          applicant_subtype?: string | null;
          applied_role: string;
          created_at?: string;
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          user_id: string;
        };
        Update: {
          answers?: Json;
          applicant_subtype?: string | null;
          applied_role?: string;
          created_at?: string;
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "role_applications_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "role_applications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      role_permissions: {
        Row: {
          id: number;
          permission_id: number;
          role_id: number;
        };
        Insert: {
          id?: number;
          permission_id: number;
          role_id: number;
        };
        Update: {
          id?: number;
          permission_id?: number;
          role_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey";
            columns: ["permission_id"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      roles: {
        Row: {
          id: number;
          name: string;
        };
        Insert: {
          id?: number;
          name: string;
        };
        Update: {
          id?: number;
          name?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          key: string;
          updated_at: string;
          updated_by: string | null;
          value: Json;
        };
        Insert: {
          key: string;
          updated_at?: string;
          updated_by?: string | null;
          value: Json;
        };
        Update: {
          key?: string;
          updated_at?: string;
          updated_by?: string | null;
          value?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "site_settings_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      success_stories: {
        Row: {
          body: string;
          created_at: string;
          created_by: string | null;
          id: string;
          image_url: string | null;
          is_published: boolean;
          is_showcase: boolean;
          tags: string[];
          title: string;
          venture_id: string | null;
        };
        Insert: {
          body: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_url?: string | null;
          is_published?: boolean;
          is_showcase?: boolean;
          tags?: string[];
          title: string;
          venture_id?: string | null;
        };
        Update: {
          body?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_url?: string | null;
          is_published?: boolean;
          is_showcase?: boolean;
          tags?: string[];
          title?: string;
          venture_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "success_stories_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "success_stories_venture_id_fkey";
            columns: ["venture_id"];
            isOneToOne: false;
            referencedRelation: "ventures";
            referencedColumns: ["id"];
          },
        ];
      };
      testimonials: {
        Row: {
          author_name: string;
          author_role: string;
          created_at: string;
          created_by: string | null;
          id: string;
          image_url: string | null;
          is_published: boolean;
          order_index: number;
          quote: string;
        };
        Insert: {
          author_name: string;
          author_role: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_url?: string | null;
          is_published?: boolean;
          order_index?: number;
          quote: string;
        };
        Update: {
          author_name?: string;
          author_role?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_url?: string | null;
          is_published?: boolean;
          order_index?: number;
          quote?: string;
        };
        Relationships: [
          {
            foreignKeyName: "testimonials_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          id: number;
          role_id: number;
          user_id: string;
        };
        Insert: {
          id?: number;
          role_id: number;
          user_id: string;
        };
        Update: {
          id?: number;
          role_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_roles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ventures: {
        Row: {
          approval_status: string;
          business_name: string;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
          description: string | null;
          id: string;
          impact_area: string | null;
          is_featured: boolean;
          is_women_led: boolean;
          location: string | null;
          logo_url: string | null;
          owner_id: string;
          sdg_tags: string[];
          sector: string;
          social_links: Json;
          stage: string;
          team_members: Json;
          updated_at: string;
          website_url: string | null;
        };
        Insert: {
          approval_status?: string;
          business_name: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          impact_area?: string | null;
          is_featured?: boolean;
          is_women_led?: boolean;
          location?: string | null;
          logo_url?: string | null;
          owner_id: string;
          sdg_tags?: string[];
          sector: string;
          social_links?: Json;
          stage: string;
          team_members?: Json;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: {
          approval_status?: string;
          business_name?: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          impact_area?: string | null;
          is_featured?: boolean;
          is_women_led?: boolean;
          location?: string | null;
          logo_url?: string | null;
          owner_id?: string;
          sdg_tags?: string[];
          sector?: string;
          social_links?: Json;
          stage?: string;
          team_members?: Json;
          updated_at?: string;
          website_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ventures_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      certificate_verifications: {
        Row: {
          certificate_number: string | null;
          certificate_type: string | null;
          credential_title: string | null;
          issued_at: string | null;
          recipient_name: string | null;
        };
        Relationships: [];
      };
      course_quiz_summary: {
        Row: {
          course_id: string | null;
          max_quiz_attempts: number | null;
          pass_mark: number | null;
          question_count: number | null;
          quiz_id: string | null;
          title: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "quizzes_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      admin_approve_email_change: {
        Args: { p_reason: string; req_id: string };
        Returns: undefined;
      };
      admin_decide_role_application: {
        Args: { p_application_id: string; p_decision: string };
        Returns: undefined;
      };
      admin_delete_event: {
        Args: { p_event_id: string };
        Returns: {
          notified: number;
        }[];
      };
      admin_list_users: {
        Args: never;
        Returns: {
          created_at: string;
          data_consent: boolean;
          data_consent_at: string;
          email: string;
          email_confirmed_at: string;
          full_name: string;
          gender: string | null;
          id: string;
          last_sign_in_at: string | null;
          role_id: number;
          role_name: string;
          story_consent: boolean;
          story_consent_at: string;
        }[];
      };
      admin_reject_email_change: {
        Args: { p_reason: string; req_id: string };
        Returns: undefined;
      };
      admin_set_approval: {
        Args: {
          p_entity_id: string;
          p_entity_type: string;
          p_new_status: string;
        };
        Returns: undefined;
      };
      admin_set_user_role: {
        Args: { new_role_id: number; target_user_id: string };
        Returns: undefined;
      };
      admin_set_user_status: {
        Args: { p_active: boolean; target_user_id: string };
        Returns: undefined;
      };
      check_in_with_token: {
        Args: { p_code: string; p_event_id: string };
        Returns: {
          checked_in_at: string;
          event_title: string;
        }[];
      };
      course_effective_price: { Args: { p_course_id: string }; Returns: number };
      drain_email_outbox: { Args: never; Returns: number };
      event_checkin_code: {
        Args: { p_event_id: string };
        Returns: {
          code: string;
          expires_in_seconds: number;
        }[];
      };
      event_checkin_code_for_window: {
        Args: { p_event_id: string; p_window: number };
        Returns: string;
      };
      get_applicant_contact: {
        Args: { p_application_id: string };
        Returns: string;
      };
      get_quiz_for_attempt: { Args: { p_course_id: string }; Returns: Json };
      has_permission: { Args: { perm_name: string }; Returns: boolean };
      has_role: { Args: { role_name: string }; Returns: boolean };
      is_active_user: { Args: never; Returns: boolean };
      is_admin: { Args: never; Returns: boolean };
      is_forum_member: { Args: { p_forum_id: string }; Returns: boolean };
      is_forum_owner: { Args: { p_forum_id: string }; Returns: boolean };
      is_mentor_for_venture: {
        Args: { p_venture_id: string };
        Returns: boolean;
      };
      issue_course_certificate: {
        Args: { p_course_id: string };
        Returns: {
          certificate_number: string;
          certificate_type: string;
          id: string;
          issued_at: string;
          reference_id: string;
          user_id: string;
          verification_url: string;
        };
        SetofOptions: {
          from: "*";
          to: "certificates";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      issue_event_certificate: {
        Args: { p_event_id: string };
        Returns: {
          certificate_number: string;
          certificate_type: string;
          id: string;
          issued_at: string;
          reference_id: string;
          user_id: string;
          verification_url: string;
        };
        SetofOptions: {
          from: "*";
          to: "certificates";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      issue_incubation_certificate: {
        Args: { p_program_id: string; p_venture_id: string };
        Returns: {
          certificate_number: string;
          certificate_type: string;
          id: string;
          issued_at: string;
          reference_id: string;
          user_id: string;
          verification_url: string;
        };
        SetofOptions: {
          from: "*";
          to: "certificates";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      log_audit: {
        Args: {
          p_action: string;
          p_details?: Json;
          p_entity_id: string;
          p_entity_type: string;
        };
        Returns: undefined;
      };
      notify: {
        Args: {
          p_body?: string;
          p_link_path?: string;
          p_title: string;
          p_type: string;
          p_user_id: string;
        };
        Returns: string;
      };
      requeue_stalled_emails: { Args: never; Returns: number };
      share_application_contact: {
        Args: { p_application_id: string };
        Returns: undefined;
      };
      submit_quiz_attempt: {
        Args: { p_answers: Json; p_course_id: string };
        Returns: {
          attempt_no: number;
          attempts_remaining: number;
          passed: boolean;
          score_percentage: number;
        }[];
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
