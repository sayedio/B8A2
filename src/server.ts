import app from "./app";
import { config } from "./config/env";
import { connect_db } from "./config/db";

const main = () => {
  connect_db()
    .then(() => {
      console.log("DB Connected Successfully");
    })
    .catch((err) => {
      console.error("Error while connecting to DB: ", err);
    });
  app.listen(config.PORT, () => {
    console.log(`running on port: ${config.PORT}`);
  });
};

main();
