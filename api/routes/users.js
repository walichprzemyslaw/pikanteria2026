import express from "express";
import {
  deleteUser,
  getUser,
  getUsers,
  updateUser,
  confirmUser,
  resetPassword,
  forgetPassword
} from "../controllers/user.js";
import { verifyAdmin, verifyUser } from "../utils/verifyToken.js";

const router = express.Router();

// UPDATE USER
router.put("/:id", verifyUser, updateUser);

// CONFIRM USER
router.get("/confirm/:id/:token", confirmUser);

// FORGET PASSWORD
router.post("/forget-password", forgetPassword);

// RESET PASSWORD
router.post("/reset-password/:id/:token", resetPassword);

// DELETE USER
router.delete("/:id", verifyUser, deleteUser);

// GET USER BY ID
router.get("/find/:id", verifyUser, getUser);

// GET USERS
router.get("/", verifyAdmin, getUsers);

export default router;
