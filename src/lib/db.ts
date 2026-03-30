import { neon } from '@neondatabase/serverless';

// Note: In a production environment, this should be moved to an environment variable (.env)
const connectionString = "postgresql://neondb_owner:npg_eAQ5NmP9JxRh@ep-wispy-mode-anturx1z.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require";

export const sql = neon(connectionString);

/**
 * Initializes the database schema if it doesn't exist.
 * This is a simplified approach for demonstration.
 */
export const initDb = async () => {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS agreements (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;
    console.log("Database schema verified.");
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
};