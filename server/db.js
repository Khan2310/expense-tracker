const mysql = require("mysql2/promise");

/** MySQL connection pool — update credentials to match your local setup */
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "expense_tracker",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Creates the `expenses` table if it doesn't already exist,
 * then seeds it with sample rows when it's empty.
 */
async function initDB() {
  // Use a bare connection (no default DB) to create the database first,
  // so the pool (which targets expense_tracker) can connect successfully.
  const bare = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  });
  await bare.query("CREATE DATABASE IF NOT EXISTS `expense_tracker`");
  await bare.end();

  const conn = await pool.getConnection();
  try {
    // Create expenses table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id           VARCHAR(36)    NOT NULL PRIMARY KEY,
        title        VARCHAR(255)   NOT NULL,
        amount       DECIMAL(10, 2) NOT NULL,
        date         VARCHAR(50)    NOT NULL,
        category     VARCHAR(100)   NOT NULL,
        is_mandatory TINYINT(1)     NOT NULL DEFAULT 0,
        note         TEXT,
        created_at   TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Seed with sample data only when the table is empty
    const [rows] = await conn.query(`SELECT COUNT(*) AS cnt FROM expenses`);
    if (rows[0].cnt === 0) {
      await conn.query(`
        INSERT INTO expenses (id, title, amount, date, category, is_mandatory, note) VALUES
          ('1', 'Lunch at Restaurant',  25.50, 'Dec 3, 2024',  'food',          0, 'Had a great meal with friends!'),
          ('2', 'Gas Station',          45.00, 'Dec 2, 2024',  'gas',           1, 'Filled up the tank for the road trip.'),
          ('3', 'Grocery Shopping',     85.30, 'Dec 1, 2024',  'shopping',      1, 'Bought ingredients for the week.'),
          ('4', 'Movie Tickets',        28.00, 'Nov 30, 2024', 'entertainment', 0, 'Watched the latest blockbuster with family.')
      `);
      console.log("Database seeded with sample expenses.");
    }

    console.log("Database initialised successfully.");
  } finally {
    conn.release();
  }
}

module.exports = { pool, initDB };
