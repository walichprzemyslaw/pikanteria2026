import mongoose from "mongoose";

const EmployeeSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phone: { type: String, required: true },
  salary: { type: Number, required: false },
  allowed: { type: String, required: false },
  workHistory: [
    {
      date: { type: Date, required: false },
      startTime:{type: String, required: false },
      endTime:{type: String, required: false},
      hoursWorked: { type: Number, required: false },
    },
  ],
});

export default mongoose.model("Employee", EmployeeSchema);
