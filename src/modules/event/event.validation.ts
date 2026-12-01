// {
//   "title": "TypeScript Advanced Architecture",
//   "description": "Deep dive into enterprise TS patterns and modular design.",
//   "category": "tech",
//   "date": "2026-12-10T10:00:00.000Z",
//   "location": "Dhaka Tech Hub",
//   "total_seats": 50,
//   "price": 1500.00
// }

import { z } from "zod";

export const createEventSchema = z.strictObject({
  title: z.string().min(1, "Title is required"),

  description: z.string().min(1, "Description is required"),

  category: z.string().min(1, "Category is required"),

  date: z.iso.datetime("A valid date is required"),

  location: z.string().min(1, "Location is required"),

  total_seats: z
    .number()
    .int()
    .positive("Total seats must be a positive integer"),

  price: z.number().nonnegative("Price cannot be negative"),
});
export type CreateEventPayload = z.infer<typeof createEventSchema>;

export const updateEventSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    category: z.string().optional(),
    date: z.string().optional(),
    location: z.string().optional(),
    total_seats: z.number().optional(),
    price: z.number().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

export type updateEventPayload = z.infer<typeof updateEventSchema>;
