import { Database } from "./src/lib/database.types";
type ForumsTable = Database["public"]["Tables"]["forums"];
type InsertType = ForumsTable["Insert"];
let test: InsertType = {} as any;
test.title = "test";
