import { defineConfig } from "drizzle-kit";
export default defineConfig({
  dialect: "postgresql",
  schema: "./utils/schema.js",
  out: "./drizzle",
  dbCredentials : {

    url:'postgresql://neondb_owner:npg_4OdGEvQaL1gC@ep-odd-fire-a1c8h9kc-pooler.ap-southeast-1.aws.neon.tech/intervai-ai?sslmode=require&channel_binding=require',

  }
  
});