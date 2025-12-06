import { onRequest } from "firebase-functions/https";
import app from "../src/app";

export const api = onRequest(app);