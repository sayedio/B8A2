import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string("Name is required"),
  email: z.string("email is required").email("A valid email required"),
  password: z.string("Password is required"),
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
