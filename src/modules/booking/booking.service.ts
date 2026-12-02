import { Result } from "pg";
import { pool } from "../../config/db";
import { AppError } from "../../utils/ErrorClass";
import { bookingPayloadType } from "./booking.validation";

const createBookingIntoDB = async (
  user_id: number,
  payload: bookingPayloadType,
) => {
  const { event_id, tickets_booked } = payload;
  const eventResult = await pool.query(
    `
    SELECT * FROM events
    WHERE id=$1
    `,
    [event_id],
  );
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not fount");
  }
  if (eventResult.rows[0].organizer_id === user_id) {
    throw new AppError(403, "organizers cannot book their own events");
  }
  if (new Date(eventResult.rows[0].date) < new Date()) {
    throw new AppError(
      400,
      "Cannot book tickets for an event that has already passed",
    );
  }
  if (eventResult.rows[0].available_seats < Number(tickets_booked)) {
    throw new AppError(400, "Sold Out / Insufficient seats");
  }
  const total_price = eventResult.rows[0].price * Number(tickets_booked);
  const available_seats =
    eventResult.rows[0].available_seats - Number(tickets_booked);

  const eventUpdateResult = await pool.query(
    `
    UPDATE events SET 
      available_seats = $1,
      updated_at = NOW()
        WHERE id=$2 
    `,
    [available_seats, event_id],
  );
  const bookingSaveResult = await pool.query(
    `
    INSERT INTO bookings (event_id,attendee_id,tickets_booked,total_price,status)
    values($1,$2,$3,$4,$5) RETURNING *
    
    `,
    [event_id, user_id, tickets_booked, total_price, "confirmed"],
  );

  return bookingSaveResult.rows[0];
};

// const bookingResult = await pool.query(
//     `
//     SELECT
//       b.id,
//       b.ticket_booked,
//       b.total_price,
//       b.status,
//         json_build_object(
//           'id', u.id,
//           'title', u.name,
//           'date', u.email,
//           'location', e.location
//           ) AS event,
//     FROM bookings as b
//     LEFT JOIN events as e
//     ON e.id = b.event_id,
//     WHERE user_id=$1
//     `,
//     [user_id],
//   );
//   return bookingResult.rowCount ? bookingResult.rows : [];

const getBookingsFromDB = async (user_id: number) => {
  const bookingResult = await pool.query(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings AS b
    LEFT JOIN events AS e
      ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [user_id],
  );

  return bookingResult.rows;
};

const cancelBookingFromDB = async (booking_id: number, user_id: number) => {
  const bookingResult = await pool.query(
    `
    SELECT * FROM bookings
    WHERE id=$1
    `,
    [booking_id],
  );
  if (bookingResult.rowCount === 0) {
    throw new AppError(404, "Booking not found");
  }
  if (bookingResult.rows[0].attendee_id !== user_id) {
    throw new AppError(403, "Forbidden access");
  }
  if (bookingResult.rows[0].status === "cancelled") {
    throw new AppError(409, "Booking already cancelled");
  }
  const eventResult = await pool.query(
    `
    SELECT * FROM events
    WHERE id=$1
    
    `,
    [bookingResult.rows[0].event_id],
  );
  if (new Date(eventResult.rows[0].date) <= new Date()) {
    throw new AppError(
      400,
      "a booking cannot be cancelled after the event has started)",
    );
  }
  const bookingUpdateResult = await pool.query(
    `
    UPDATE bookings SET
      status='cancelled',
      updated_at=NOW()
      WHERE id=$1 RETURNING *
    `,
    [booking_id],
  );

  const eventUpdateResult = await pool.query(
    `
      UPDATE events SET
      available_seats=available_seats + $1,
      updated_at = NOW()
      WHERE id=$2
      `,
    [bookingResult.rows[0].tickets_booked, bookingResult.rows[0].event_id],
  );
  return bookingUpdateResult.rows[0];
};

export const bookingService = {
  createBookingIntoDB,
  getBookingsFromDB,
  cancelBookingFromDB,
};
