import express from "express";
import { getPlaces } from "../controllers/place.controller.js";

const router = express.Router();

// [GET] /api/places
// Endpoint lấy toàn bộ danh sách chi nhánh Highlands Coffee
router.get("/", getPlaces);

export default router;
