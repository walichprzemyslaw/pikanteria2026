import express from "express";
import {
  createVoucher,
  deleteVoucher,
  getVoucher,
  getVouchers,
  updateVoucher,
} from "../controllers/voucher.js";
import { verifyAdmin } from "../utils/verifyToken.js";

const router = express.Router();

// GET ALL Vouchers
router.get("/", getVouchers);

// GET Voucher BY Voucher ID
router.get("/find/:id", getVoucher);

// CREATE Voucher
router.post("/", verifyAdmin, createVoucher); 

// UPDATE Voucher
router.put("/:id", updateVoucher);

// DELETE Voucher
router.delete("/:id", verifyAdmin, deleteVoucher);
export default router;
