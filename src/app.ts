import express from "express";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { globalError } from "./middleware/error.middleware";
import { bookingRoute } from "./modules/booking/booking.route";
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req, res) => {
  res.send("EventHive is live");
});
app.use(globalError);
export default app;
