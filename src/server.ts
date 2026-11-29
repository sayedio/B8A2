import app from "./app";

const main = () => {
  app.listen(8000, () => {
    console.log("running on port 8000");
  });
};

main();
