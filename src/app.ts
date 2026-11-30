import express from "express";
import { authRoute } from "./modules/auth/auth.route";
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRoute);

app.get("/", (req, res) => {
  res.send("EventHive is live");
});

export default app;
