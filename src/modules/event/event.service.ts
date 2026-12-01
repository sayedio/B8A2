import { pool } from "../../config/db";
import { ILike } from "./event.interface";
import { CreateEventPayload } from "./event.validation";
// {
//   "title": "TypeScript Advanced Architecture",
//   "description": "Deep dive into enterprise TS patterns and modular design.",
//   "category": "tech",
//   "date": "2026-12-10T10:00:00.000Z",
//   "location": "Dhaka Tech Hub",
//   "total_seats": 50,
//   "price": 1500.00
// }

const createEventIntoDB = async (payload: CreateEventPayload, id: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
      INSERT INTO events 
      (title,description,category, date, location,total_seats,available_seats,price,organizer_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
      `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      id,
    ],
  );
  return result.rows[0];
};

const getAlEventFromDB = async (payload: ILike) => {
  const { search } = payload;
  let trimmedSearch;
  if (search) {
    trimmedSearch = search.trim();
  }

  const result = await pool.query(
    `
  SELECT * FROM events
  WHERE ($1::text IS NULL OR title ILIKE $1 OR description ILIKE $1)
  ORDER BY created_at DESC
  `,
    [trimmedSearch ? `%${search}%` : null],
  );

  return result.rows;
};
const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
    SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [Number(id)],
  );

  return result.rows[0] ?? {};
};

export const eventService = {
  createEventIntoDB,
  getAlEventFromDB,
  getSingleEventFromDB,
};
