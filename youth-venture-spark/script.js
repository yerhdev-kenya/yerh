const fs = require('fs');
const file = 'c:/Users/user/Desktop/feiso/youth-venture-spark/src/lib/database.types.ts';
let content = fs.readFileSync(file, 'utf8');

const tablesToAdd = 
      groups: {
        Row: {
          id: string;
          name: string;
          type: string;
          description: string | null;
          is_open_for_applications: boolean | null;
          parent_group_id: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          type: string;
          description?: string | null;
          is_open_for_applications?: boolean | null;
          parent_group_id?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          type?: string;
          description?: string | null;
          is_open_for_applications?: boolean | null;
          parent_group_id?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "groups_parent_group_id_fkey";
            columns: ["parent_group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          }
        ];
      };
      group_members: {
        Row: {
          id: string;
          group_id: string | null;
          user_id: string | null;
          role: string | null;
          status: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          group_id?: string | null;
          user_id?: string | null;
          role?: string | null;
          status?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          group_id?: string | null;
          user_id?: string | null;
          role?: string | null;
          status?: string | null;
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
          }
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
          }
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
          }
        ];
      };
;

const lines = content.split('\\n');
let pTablesIndex = -1;
let openBraces = 0;
let inPublic = false;

for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('public: {')) {
        inPublic = true;
    }
    if (inPublic && lines[i].includes('Tables: {')) {
        pTablesIndex = i;
        break;
    }
}

if (pTablesIndex !== -1) {
    lines.splice(pTablesIndex + 1, 0, tablesToAdd);
    fs.writeFileSync(file, lines.join('\\n'));
    console.log('Successfully injected tables');
} else {
    console.log('Failed to find public: { Tables: {');
}
