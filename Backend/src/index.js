import dotenv from "dotenv";

dotenv.config();

dotenv.config({
  path: "./.env",
});

import { app } from "./app.js";
import { connectDb } from "./db/dbConnection.js";

connectDb()
  .then(() => {
    app.listen(process.env.PORT || 3010, () => {
      console.log(`server is running at port ${process.env.PORT || 3010}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection failed ", error);
  });
