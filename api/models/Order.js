import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    customerId: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    email: { type: String },
    street: { type: String },
    homeNumber: { type: String },
    city: { type: String },
    phone: { type: Number },
    nip: { type: Number },
    products: [
      {
        name: { type: String, required: true },
        size: { type: String },
        taste: { type: String },
        drink: { type: String },
        crust: { type: String },
        price: { type: Number },
        sup: { type: Number },
        quantity: { type: Number },
        category: { type: String },
        img: { type: String },
        addedIngredients: { type: [String] },
        excludedIngredients: { type: [String] },
        firstHalf: {
          name: { type: String },
          addedIngredients: { type: [String] },
          excludedIngredients: { type: [String] },
        },
        secondHalf: {
          name: { type: String },
          addedIngredients2: { type: [String] },
          excludedIngredients2: { type: [String] },
        },
        firstItem: {
          name: {type:String},
          ingredients: {type: [String]},
          addedIngredients: {type: [String]},
          excludedIngredients: {type: [String]},
          crust: {type: String}
        },
        secondItem: {
          name: {type:String},
          ingredients: {type: [String]},
          addedIngredients: {type: [String]},
          excludedIngredients: {type: [String]},
          crust: {type: String}
        },
        thirdItem: {
          name: {type:String},
          ingredients: {type: [String]},
          addedIngredients: {type: [String]},
          excludedIngredients: {type: [String]},
          crust: {type: String}
        },
        fourthItem: {
          name: {type:String},
          ingredients: {type: [String]},
          addedIngredients: {type: [String]},
          excludedIngredients: {type: [String]},
          crust: {type: String}
        },
      },
    ],
    deliveryCost: { type: Number },
    tip: { type: Number },
    tipAmount: { type: Number },
    voucherName: {type: String, required: false},
    discount: { type: Number, required: false },
    discountAmount: { type: Number, required: false },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      required: true,
      enum: ["pending", "preparation", "ready", "delivered", "cancelled"],
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ["cash", "online", "terminal", "pyszne"],
    },
    paymentCompleted: { type: Boolean, default: false },
    paymentReciver: { type: String },
    deliveryMethod: { type: String },
    delivery: { type: Boolean, required: true },
    deliveryTime: { type: String, required: true },
    comments: { type: String },
    trId: {type: String },
    crc: {type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
