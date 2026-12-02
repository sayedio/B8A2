import { z } from "zod";

export const bookingSchema = z.strictObject({
  event_id: z.number().int().positive(),
  tickets_booked: z.number().int().positive(),
});

export type bookingPayloadType = z.infer<typeof bookingSchema>;
