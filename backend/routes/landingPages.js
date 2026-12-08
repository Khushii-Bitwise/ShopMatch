const express = require("express");
const landingPageController = require("../controllers/landingPageController");
const { requireShop } = require("../middleware/auth");
const { validateRequiredFields } = require("../middleware/validation");

const router = express.Router();

router.use(requireShop);

router.get("/", landingPageController.getLandingPages);
router.get("/slug/:slug", landingPageController.getLandingPageBySlug);
router.post("/track", landingPageController.trackEvent);
router.get("/:id", landingPageController.getLandingPage);
router.post(
  "/",
  validateRequiredFields(["title", "headline", "quizId"]),
  landingPageController.createLandingPage
);
router.put("/:id", landingPageController.updateLandingPage);
router.delete("/:id", landingPageController.deleteLandingPage);

module.exports = router;
