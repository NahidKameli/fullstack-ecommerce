import express from "express";
import {
  getAllArticles,
  getArticleById,
  getFeaturedArticles,
  getRecentArticles,
} from "../controllers/articleController.js";

const router = express.Router();

router.get("/", getAllArticles);
router.get("/featured", getFeaturedArticles);
router.get("/recent", getRecentArticles);
router.get("/:id", getArticleById);

export default router;
