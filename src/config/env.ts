import dotenv from "dotenv";
import path from "path";
import { pool } from "./db";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});
export const config = {
  DB_STRING: process.env.DATABASE_URL,
  PORT: process.env.PORT,
};
export const connect_db = async () => {
  try {
    await pool.query(`
      CREATE TABLE  IF NOT EXISTS users(
      id  SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK(role IN ('attendee','organizer')) ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
  
      `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS events(
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(255) NOT NULL,
      date TIMESTAMPTZ NOT NULL,
      location varchar(255) NOT NULL,
      total_seats INT NOT NULL CHECK(total_seats>0),
      available_seats INT NOT NULL DEFAULT total_seats 
        CHECK(
          available_seats>=0 
          AND available_seats<=total_seats
          ),
      price NUMERIC(10,2) NOT NULL CHECK(PRICE >=0),
      organizer_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW() 


      )
      
      `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings(
      id SERIAL PRIMARY KEY,
      event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      attendee_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      tickets_booked INT NOT NULL CHECK(tickets_booked >0),
      total_price NUMERIC(10,2) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed','cancelled')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )

      `);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("Error while connecting db:", error.message);
    }
    throw error;
  }
};
