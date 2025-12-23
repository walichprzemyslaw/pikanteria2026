import mongoose from "mongoose";

const VoucherSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: Number },
  isPercentage: { type: Boolean, default: true },
  quantity: {type: Number, required: true},
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
});

export default mongoose.model("Voucher", VoucherSchema);
