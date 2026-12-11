const db = require("../config/db");

// Autumn Semester runs July–November (December treated as Autumn)
// Spring Semester runs January–April/May (June treated as Spring)
const SEMESTER_RANGES = [
  { name: "Spring", startMonth: 1, endMonth: 6 },
  { name: "Autumn", startMonth: 7, endMonth: 12 },
];

/**
 * Computes the semester label (e.g. "Autumn-2026", "Spring-2027") from a date
 * string or falls back to the current date if missing/invalid.
 */
const getSemester = (dateInput) => {
  let year;
  let month;

  if (typeof dateInput === "string") {
    const match = dateInput.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      const parsedMonth = Number(match[2]);
      if (parsedMonth >= 1 && parsedMonth <= 12) {
        year = Number(match[1]);
        month = parsedMonth;
      }
    }
  }

  if (year === undefined || month === undefined) {
    const candidate = dateInput ? new Date(dateInput) : new Date();
    const effectiveDate = Number.isNaN(candidate.getTime()) ? new Date() : candidate;
    year = effectiveDate.getFullYear();
    month = effectiveDate.getMonth() + 1;
  }

  const matched = SEMESTER_RANGES.find(
    ({ startMonth, endMonth }) => month >= startMonth && month <= endMonth
  );
  return `${matched.name}-${year}`;
};

const addEvent = async (req, res) => {
  try {
    const data = req.body;
    console.log(data);

    const sem = getSemester(data.date);

    await db.execute(
      `INSERT INTO events (name, date, time, hours, AA, remarks, department, sem) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.name, data.date, data.time, data.hours, data.AA, data.remarks, data.department, sem]
    );
    res.status(201).json({
      message: "Event added successfully",
      status: true,
    });
  } catch (error) {
    console.error("Error adding event:", error);
    res.status(500).json({
      message: "Internal Server Error",
      status: false,
    });
  }
};

module.exports = addEvent;