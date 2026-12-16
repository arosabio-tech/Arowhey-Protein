import { Router } from "express";
import { healthRouter } from "./health.routes";
import { productRouter } from "./product.routes";

const v1Router = Router();

v1Router.use("/health", healthRouter);
v1Router.use("/products", productRouter);

export { v1Router };
