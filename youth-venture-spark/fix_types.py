import re

with open("src/lib/database.types.ts", "r") as f:
    content = f.read()

new_table = '''
        course_pricing_rules: {
          Row: {
            id: string;
            course_id: string;
            group_id: string;
            discount_percentage: number | null;
            override_price: number | null;
            created_at: string;
          };
          Insert: {
            id?: string;
            course_id: string;
            group_id: string;
            discount_percentage?: number | null;
            override_price?: number | null;
            created_at?: string;
          };
          Update: {
            id?: string;
            course_id?: string;
            group_id?: string;
            discount_percentage?: number | null;
            override_price?: number | null;
            created_at?: string;
          };
          Relationships: [
            {
              foreignKeyName: "course_pricing_rules_course_id_fkey";
              columns: ["course_id"];
              isOneToOne: false;
              referencedRelation: "courses";
              referencedColumns: ["id"];
            },
            {
              foreignKeyName: "course_pricing_rules_group_id_fkey";
              columns: ["group_id"];
              isOneToOne: false;
              referencedRelation: "groups";
              referencedColumns: ["id"];
            }
          ];
        };'''

if "course_pricing_rules" not in content:
    content = content.replace('        course_groups: {', new_table + '\n        course_groups: {')

with open("src/lib/database.types.ts", "w") as f:
    f.write(content)
