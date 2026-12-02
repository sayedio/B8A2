import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string("Name is required").min(1),
  email: z.string("email is required").email("A valid email required").min(1),
  password: z.string("Password is required").min(1),
  role: z
    .enum(["attendee", "organizer"], "Only attendee or organizer type role")
    .optional(),
});

export const loginUserSchema = z.strictObject({
  email: z.string("email is required").email("A valid email required"),
  password: z.string("Password is required"),
});

export type SignUpPayload = z.infer<typeof createUserSchema>;
export type LoginPayload = z.infer<typeof loginUserSchema>;
