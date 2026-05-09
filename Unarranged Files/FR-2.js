const { Pool } = require('pg');

// Configure connection (adjust with your DB credentials)
const pool = new Pool({
  user: 'your_username',
  host: 'localhost',
  database: 'restaurant_db',
  password: 'your_password',
  port: 5432,
});

// Function to check real-time table availability
async function getAvailableTables(date, time, pax) {
  const query = `
    SELECT t.Table_ID, t.Capacity, t.Table_Status
    FROM Tables t
    WHERE t.Table_Status = 'Available'
      AND t.Capacity >= $3
      AND NOT EXISTS (
          SELECT 1
          FROM Reservations r
          WHERE r.Table_ID = t.Table_ID
            AND r.Date = $1
            AND r.Time = $2
            AND r.Reservation_Status = 'Reserved'
      )
    ORDER BY t.Capacity ASC;
  `;

  try {
    const result = await pool.query(query, [date, time, pax]);
    return result.rows;
  } catch (err) {
    console.error('Error running query:', err);
    throw err;
  }
}

// Example usage
(async () => {
  const available = await getAvailableTables('2026-05-09', '19:00:00', 4);
  console.log('Available Tables:', available);
})();
