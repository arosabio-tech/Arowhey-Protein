import { Router } from "express";
import { addressRouter } from "./address.routes";
import { adminRouter } from "./admin.routes";
import { authRouter } from "./auth.routes";
import { checkoutRouter } from "./checkout.routes";
import { healthRouter } from "./health.routes";
import { productRouter } from "./product.routes";

const v1Router = Router();

v1Router.use("/health", healthRouter);
v1Router.use("/products", productRouter);
v1Router.use("/auth", authRouter);
v1Router.use("/addresses", addressRouter);
v1Router.use("/checkout", checkoutRouter);
v1Router.use("/admin", adminRouter);

export { v1Router };
