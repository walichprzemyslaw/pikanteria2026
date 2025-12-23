import express from "express";
import {
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  getOrdersByUser,
  getOrdersByDate,
  getOrdersByStatus,
  updateOrder,
  getOnlinePaymentOptions,
  onlinePayment,
  updateMany,
  handleNotification
} from "../controllers/order.js";
import { verifyAdmin, verifyUser } from "../utils/verifyToken.js";
import { sendReport, sendReportPaycheck } from "../utils/report.js";

const router = express.Router();

// GET ALL ORDERS
router.get("/", verifyAdmin, getOrders);

// GET ORDER BY ORDER ID
router.get("/find/:id", getOrder);

//GET ORDERS BY DATE
router.get("/day/:day/:month/:year", getOrdersByDate)

//TEST TPAY
router.post("/online", handleNotification) 

//GET ORDERS BY STATUS
router.get("/today/:day/:month/:year/:status", getOrdersByStatus)

//GET REPORT BY DATE
router.get("/report/:startDay/:startMonth/:startYear/:endDay/:endMonth/:endYear/:email", sendReport); 

//GET PAYCHCECK BY DATE
router.get("/reportpaycheck/:startDay/:startMonth/:startYear/:endDay/:endMonth/:endYear/:email", sendReportPaycheck); 

// GET ORDERS BY USER ID
router.get("/user/:id", getOrdersByUser)

// GET ONLINE PAYMENT OPTIONS
router.get("/onlinepayment", getOnlinePaymentOptions)

// UPDATE ONLINE PAYMENT DETAILS
router.post("/onlinepaymentdetails", onlinePayment)

// CREATE ORDER
router.post("/", createOrder);

// UPDATE ORDER
router.put("/:id", verifyAdmin, updateOrder);  

// DELETE ORDER
router.delete("/:id", verifyAdmin, deleteOrder);

export default router;
