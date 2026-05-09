const pool = require('./db'); // your db.js connection file

// Function to find available tables or combinations
async function findTablesForParty(date, time, pax) {
  if (pax > 12) {
    throw new Error("Party size exceeds maximum limit of 12 Pax.");
  }

  const query = `
    SELECT t.Table_ID, t.Capacity, t.Table_Status
    FROM Tables t
    WHERE t.Table_Status = 'Available'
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
    const result = await pool.query(query, [date, time]);
    const availableTables = result.rows;

    // First, check if a single table can fit
    const singleTable = availableTables.find(t => t.capacity >= pax);
    if (singleTable) {
      return [singleTable];
    }

    // Otherwise, try combinations
    let combination = [];
    let totalCapacity = 0;

    for (const table of availableTables) {
      if (totalCapacity < pax) {
        combination.push(table);
        totalCapacity += table.capacity;
      }
      if (totalCapacity >= pax) break;
    }

    if (totalCapacity >= pax) {
      return combination;
    } else {
      return []; // No suitable combination found
    }
  } catch (err) {
    console.error("Error running query:", err);
    throw err;
  }
}

// Example usage
(async () => {
  const tables = await findTablesForParty('2026-05-09', '19:00:00', 8);
  if (tables.length > 0) {
    console.log("Tables assigned:", tables);
  } else {
    console.log("No suitable tables available.");
  }
})();
