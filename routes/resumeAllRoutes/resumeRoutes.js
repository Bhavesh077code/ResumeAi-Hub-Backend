

import express from "express";

import { createResume } from "../../controller/resumeBuilderController/resumeController.js";
import { getUserResumes } from "../../controller/resumeBuilderController/getResumeController.js";
import { generateProfessionalSummary } from "../../controller/resumeBuilderController/aiSummaryController.js";

import upload from "../../middleware/upload.js";

import { authMiddleware } from "../../middleware/authMiddleware.js";
import { deleteResume } from "../../controller/resumeBuilderController/deleteResumeController.js";


import { updateResume } from "../../controller/resumeBuilderController/updateResumecontroller.js";
import { getResumeById } from "../../controller/resumeBuilderController/getResumeIdController.js";

const router = express.Router();

// Create resume
router.post("/create", authMiddleware, upload.single("image"), createResume);

// Get user's resumes
router.get(
  "/user/:id",
  authMiddleware,
  getUserResumes
);

// AI summary
router.get(
  "/summary/:resumeId",
  authMiddleware,
  generateProfessionalSummary
);

// Delete resume
router.delete(
  "/delete/:id",
  authMiddleware,
  deleteResume
);

// Update resume
router.put("/update/:id",
  authMiddleware,
  upload.single("image"),
  updateResume
);


// Get resume
router.get(
  "/resume/:id",
  authMiddleware,
  getResumeById
);

export default router;
