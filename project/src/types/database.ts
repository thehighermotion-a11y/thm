export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      site_settings: {
        Row: {
          id: string;
          admin_passcode: string;
          projects_count: number;
          clients_count: number;
          total_views: string;
          subscribers_reach: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          admin_passcode?: string;
          projects_count?: number;
          clients_count?: number;
          total_views?: string;
          subscribers_reach?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          admin_passcode?: string;
          projects_count?: number;
          clients_count?: number;
          total_views?: string;
          subscribers_reach?: string;
          updated_at?: string;
        };
      };
      hero_scenes: {
        Row: {
          id: string;
          youtube_id: string;
          title: string;
          client: string;
          views: string;
          category: string;
          start_sec: number;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          youtube_id: string;
          title: string;
          client: string;
          views: string;
          category: string;
          start_sec?: number;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          youtube_id?: string;
          title?: string;
          client?: string;
          views?: string;
          category?: string;
          start_sec?: number;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      marquee_items: {
        Row: {
          id: string;
          row_number: number;
          youtube_id: string;
          title: string;
          category: string;
          channel: string;
          views: string;
          duration: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          row_number: number;
          youtube_id: string;
          title: string;
          category: string;
          channel: string;
          views: string;
          duration: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          row_number?: number;
          youtube_id?: string;
          title?: string;
          category?: string;
          channel?: string;
          views?: string;
          duration?: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: number;
          title: string;
          category: string;
          tags: string[];
          description: string;
          thumbnail: string;
          youtube_id: string | null;
          external_url: string | null;
          is_local_video: boolean;
          local_video_label: string | null;
          drive_url: string | null;
          views: string | null;
          duration: string | null;
          channel: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: number;
          title: string;
          category: string;
          tags?: string[];
          description?: string;
          thumbnail?: string;
          youtube_id?: string | null;
          external_url?: string | null;
          is_local_video?: boolean;
          local_video_label?: string | null;
          drive_url?: string | null;
          views?: string | null;
          duration?: string | null;
          channel?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          title?: string;
          category?: string;
          tags?: string[];
          description?: string;
          thumbnail?: string;
          youtube_id?: string | null;
          external_url?: string | null;
          is_local_video?: boolean;
          local_video_label?: string | null;
          drive_url?: string | null;
          views?: string | null;
          duration?: string | null;
          channel?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      comparison_presets: {
        Row: {
          id: string;
          name: string;
          subtitle: string;
          youtube_id: string;
          raw_label: string;
          master_label: string;
          improvements: string[];
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          subtitle: string;
          youtube_id: string;
          raw_label: string;
          master_label: string;
          improvements?: string[];
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          subtitle?: string;
          youtube_id?: string;
          raw_label?: string;
          master_label?: string;
          improvements?: string[];
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      employees: {
        Row: {
          id: string;
          name: string;
          email: string;
          passcode: string;
          role: string;
          department: string | null;
          join_date: string;
          status: 'Active' | 'Onboarding' | 'Leave';
          phone: string | null;
          address: string | null;
          emergency_contact: string | null;
          emergency_phone: string | null;
          notes: string | null;
          bank_details: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          passcode?: string;
          role: string;
          department?: string | null;
          join_date: string;
          status?: 'Active' | 'Onboarding' | 'Leave';
          phone?: string | null;
          address?: string | null;
          emergency_contact?: string | null;
          emergency_phone?: string | null;
          notes?: string | null;
          bank_details?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          passcode?: string;
          role?: string;
          department?: string | null;
          join_date?: string;
          status?: 'Active' | 'Onboarding' | 'Leave';
          phone?: string | null;
          address?: string | null;
          emergency_contact?: string | null;
          emergency_phone?: string | null;
          notes?: string | null;
          bank_details?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      employee_documents: {
        Row: {
          id: string;
          employee_id: string;
          title: string;
          type: string;
          file_name: string;
          file_size: string | null;
          file_url: string | null;
          upload_date: string;
          status: string;
          admin_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          employee_id: string;
          title: string;
          type: string;
          file_name: string;
          file_size?: string | null;
          file_url?: string | null;
          upload_date: string;
          status?: string;
          admin_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          title?: string;
          type?: string;
          file_name?: string;
          file_size?: string | null;
          file_url?: string | null;
          upload_date?: string;
          status?: string;
          admin_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      employee_work_logs: {
        Row: {
          id: string;
          employee_id: string;
          employee_name: string;
          project_title: string;
          task_description: string;
          category: string;
          hours_spent: number;
          date: string;
          deliverable_url: string | null;
          status: string;
          admin_feedback: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          employee_id: string;
          employee_name: string;
          project_title: string;
          task_description: string;
          category: string;
          hours_spent?: number;
          date: string;
          deliverable_url?: string | null;
          status?: string;
          admin_feedback?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          employee_name?: string;
          project_title?: string;
          task_description?: string;
          category?: string;
          hours_spent?: number;
          date?: string;
          deliverable_url?: string | null;
          status?: string;
          admin_feedback?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      employee_resources: {
        Row: {
          id: string;
          title: string;
          category: string;
          description: string;
          url: string;
          file_type: string | null;
          size: string | null;
          added_date: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          title: string;
          category: string;
          description: string;
          url: string;
          file_type?: string | null;
          size?: string | null;
          added_date: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          category?: string;
          description?: string;
          url?: string;
          file_type?: string | null;
          size?: string | null;
          added_date?: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      production_assets: {
        Row: {
          id: string;
          sub_option: string;
          title: string;
          description: string;
          url: string;
          file_type: string | null;
          size: string | null;
          version: string | null;
          thumbnail: string | null;
          added_date: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          sub_option: string;
          title: string;
          description: string;
          url: string;
          file_type?: string | null;
          size?: string | null;
          version?: string | null;
          thumbnail?: string | null;
          added_date: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sub_option?: string;
          title?: string;
          description?: string;
          url?: string;
          file_type?: string | null;
          size?: string | null;
          version?: string | null;
          thumbnail?: string | null;
          added_date?: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      training_materials: {
        Row: {
          id: string;
          sub_option: string;
          title: string;
          description: string;
          url: string;
          video_url: string | null;
          duration: string | null;
          level: string | null;
          instructor: string | null;
          file_type: string | null;
          size: string | null;
          added_date: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          sub_option: string;
          title: string;
          description: string;
          url: string;
          video_url?: string | null;
          duration?: string | null;
          level?: string | null;
          instructor?: string | null;
          file_type?: string | null;
          size?: string | null;
          added_date: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sub_option?: string;
          title?: string;
          description?: string;
          url?: string;
          video_url?: string | null;
          duration?: string | null;
          level?: string | null;
          instructor?: string | null;
          file_type?: string | null;
          size?: string | null;
          added_date?: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      asset_sub_options: {
        Row: {
          id: string;
          name: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sort_order?: number;
          created_at?: string;
        };
      };
      training_sub_options: {
        Row: {
          id: string;
          name: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sort_order?: number;
          created_at?: string;
        };
      };
      contact_inquiries: {
        Row: {
          id: string;
          name: string;
          email: string;
          company: string | null;
          project: string | null;
          budget: string | null;
          message: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          company?: string | null;
          project?: string | null;
          budget?: string | null;
          message: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          company?: string | null;
          project?: string | null;
          budget?: string | null;
          message?: string;
          status?: string;
          created_at?: string;
        };
      };
      job_applications: {
        Row: {
          id: string;
          role: string;
          name: string;
          email: string;
          address: string | null;
          phone: string | null;
          whatsapp: string | null;
          age: string | null;
          has_pc: string | null;
          pc_specs: string | null;
          youtube_channel: string | null;
          games_anime: string | null;
          portfolio: string | null;
          questions: string | null;
          application_date: string | null;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          role: string;
          name: string;
          email: string;
          address?: string | null;
          phone?: string | null;
          whatsapp?: string | null;
          age?: string | null;
          has_pc?: string | null;
          pc_specs?: string | null;
          youtube_channel?: string | null;
          games_anime?: string | null;
          portfolio?: string | null;
          questions?: string | null;
          application_date?: string | null;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          role?: string;
          name?: string;
          email?: string;
          address?: string | null;
          phone?: string | null;
          whatsapp?: string | null;
          age?: string | null;
          has_pc?: string | null;
          pc_specs?: string | null;
          youtube_channel?: string | null;
          games_anime?: string | null;
          portfolio?: string | null;
          questions?: string | null;
          application_date?: string | null;
          status?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      verify_admin_passcode: {
        Args: {
          passcode: string;
        };
        Returns: boolean;
      };
      verify_employee_login: {
        Args: {
          p_email: string;
          p_passcode: string;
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
}
