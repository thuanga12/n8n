import express from "express";
import cors from "cors";
import reviewRoutes from "./routes/review.routes.js";
import reviewHighlandRoutes from "./routes/reviewHighland.routes.js";
// Import file route đối thủ vào đây
import competitorRoutes from "./routes/competitor.routes.js";
import authRoutes from "./routes/authRoutes.js";
import crm from "./routes/crm.route.js";
import aiRoutes from "./routes/ai.routes.js";
import placeRoutes from "./routes/place.routes.js";
const app = express();

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(cors());

// ĐƯA 2 DÒNG NÀY LÊN ĐẦU (Xóa dòng express.json() cũ đi)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.get("/", (req, res) => {
  res.send("API is running...");
});

// Các Route nằm ở dưới
app.use("/api/reviews", reviewRoutes);
app.use("/api/reviews-highland", reviewHighlandRoutes);
app.use('/api/auth', authRoutes);
app.use("/api/competitors", competitorRoutes);
app.use("/api/crm", crm);
app.use("/api/ai", aiRoutes);
app.use("/api/places", placeRoutes);

export default app;