import { pool } from "../../config/db";
import { AppError } from "../../utils/ErrorClass";
import { ILike } from "./event.interface";
import { CreateEventPayload, updateEventPayload } from "./event.validation";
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
const getSingleEventFromDB = async (id: number) => {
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
    [id],
  );

  return result.rows[0] ?? null;
};
const updateEventFromDB = async (
  event_id: number,
  user_id: number,
  payload: updateEventPayload,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE id=$1
    
    `,
    [event_id],
  );
  if (result.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  if (result.rows[0].organizer_id !== user_id) {
    throw new AppError(403, "Forbidden action");
  }
  const confirmedTicketBooked = await pool.query(
    `
    SELECT COALESCE(SUM(tickets_booked), 0) AS total_tickets_booked
      FROM bookings
      WHERE event_id = $1
        AND status = 'confirmed';
    `,
    [event_id],
  );
  const available_seats = total_seats !== undefined
    ? total_seats - confirmedTicketBooked.rows[0].total_tickets_booked
    : null;

  if (available_seats !== null && available_seats < 0) {
    throw new AppError(
      400,
      "Total seats cannot be lower than confirmed tickets sold",
    );
  }
  const updatedResult = await pool.query(
    `
    UPDATE events SET
      title = COALESCE($1,title),
      description = COALESCE($2,description),
      category = COALESCE($3,category),
      date = COALESCE($4,date),
      location = COALESCE($5,location),
      total_seats = COALESCE($6,total_seats),
      price = COALESCE($7,price) ,
      available_seats = COALESCE($8,available_seats),
      updated_at = NOW()
      WHERE id=$9
      RETURNING *
    
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      available_seats ?? null,
      event_id,
    ],
  );

  return updatedResult.rows[0];
};
const deleteEventFromDB = async (event_id: number, user_id: number) => {
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE id=$1
    `,
    [event_id],
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "event not Found");
  }
  if (result.rows[0].organizer_id !== user_id) {
    throw new AppError(403, "not the owner");
  }

  const isConfirmedBooking = await pool.query(
    `
    SELECT COUNT(*)::int AS total_confirmed FROM bookings
    WHERE event_id=$1 AND 
    status='confirmed'
    `,
    [event_id],
  );

  if (isConfirmedBooking.rows[0].total_confirmed > 0) {
    throw new AppError(400, "Event has confirmed bookings");
  }
  const deleteResult = await pool.query(
    `
    DELETE FROM events
    WHERE id=$1
    
    `,
    [event_id],
  );
  return deleteResult.rows[0];
};
export const eventService = {
  createEventIntoDB,
  getAlEventFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};
