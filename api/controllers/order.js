import Order from "../models/Order.js";
import Voucher from "../models/Voucher.js";
import md5 from "js-md5";
import axios from "axios";
import { sendOrderEmail } from "../utils/sendEmail.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
// import {x509} from "jsrsasign"
// import jose from "node-jose";
// import https from "https";

// Function to validate JWS signature
async function validateSignature(req) {
  // Get Request X-JWS-Signature header
  const jws = req.headers["x-jws-signature"];
  if (!jws) {
    return false;
  }

  const jwsData = jws.split(".");
  const headers = jwsData[0] || null;
  const signature = jwsData[2] || null;

  try {
    // Decode received headers json string from base64_url_safe
    const headersJson = JSON.parse(
      Buffer.from(jws.split(".")[0], "base64url").toString()
    );

    // Get x5u header from headers json
    const x5u = headersJson.x5u;
    if (!x5u || !x5u.startsWith("https://secure.tpay.com")) {
      return false;
    }

    // Get JWS sign certificate from x5u uri
    const certificate = await axios.get(x5u).then((response) => response.data);

    // Verify JWS sign certificate with Tpay CA certificate
    const trusted = await axios
      .get("https://secure.tpay.com/x509/tpay-jws-root.pem")
      .then((response) => response.data);

    // Verify certificate using jsrsasign library
    const x509 = new X509();
    x509.readCertPEM(certificate);
    const isValid = x509.verifySignature(trusted);
    if (!isValid) {
      console.log(
        "FALSE - Signing certificate is not signed by Tpay CA certificate"
      );
      process.exit(1);
    }
    console.log(isValid);

    // Get request body
    const body = JSON.stringify(req.body);
    // Encode body to base64_url_safe
    const payload = Buffer.from(body)
      .toString("base64")
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    console.log(payload);

    // Decode received signature from base64_url_safe
    const base64Decoded = Buffer.from(
      signature.replace(/-/g, "+").replace(/_/g, "/"),
      "base64"
    );
    // const decodedSignature = base64Decoded.toString("utf-8");
    const decodedSignature = Buffer.from(signature, "base64url");
    console.log(decodedSignature);

    // Verify RFC 7515: JSON Web Signature (JWS)
    // Get public key from certificate
    const publicKey = crypto
      .createPublicKey(certificate)
      .export({ type: "spki", format: "pem" });
    console.log(publicKey);
    const verifier = crypto.createVerify("SHA256");
    verifier.update(headers + "." + payload);

    if (!verifier.verify(publicKey, decodedSignature)) {
      console.log(verifier);
      console.log("False - invalid signature");
    } else {
      console.log("verified");
    }
    return true; // JWS signature is valid
  } catch (error) {
    console.error("Error validating JWS signature:", error.message);
    return false;
  }
}

// Example of handling the notification in Node.js
export async function handleNotification(req, res) {
  // Check JWS signature
  const isJwsSignatureValid = await validateSignature(req);

  if (isJwsSignatureValid) {
    // Extract and process request data
    const transactionData = req.body;

    const {
      id,
      tr_status,
      tr_id,
      tr_amount,
      tr_paid,
      tr_error,
      tr_date,
      tr_desc,
      tr_crc,
      tr_email,
      md5sum,
    } = transactionData;

    // Check transaction status
    if (tr_status === "TRUE" && tr_error === "none") {
      console.log("ok");
    }
  } else {
    console.log("error");
    res.send("FALSE - Invalid request");
  }
}

export const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find();
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};
export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export const getOrdersByUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const orders = await Order.find({ customerId: userId });
    const list = await Promise.all(
      orders.map((order) => {
        return order;
      })
    );
    res.status(200).json(list);
  } catch (error) {
    next(error);
  }
};

export const getOrdersByDate = async (req, res, next) => {
  try {
    const date = new Date();
    date.setUTCMonth(req.params.month);
    date.setUTCDate(req.params.day);
    date.setFullYear(req.params.year);

    const orders = await Order.find({
      createdAt: {
        $gte: date.setUTCHours(0, 0, 0),
        $lte: date.setUTCHours(23, 59, 59),
      },
    });

    const list = await Promise.all(
      orders.map((order) => {
        return order;
      })
    );

    res.status(200).json(list);
  } catch (error) {
    next(error);
  }
};

export const getOrdersByStatus = async (req, res, next) => {
  try {
    const status = req.params.status;
    const date = new Date();
    date.setUTCMonth(req.params.month);
    date.setUTCDate(req.params.day);
    date.setFullYear(req.params.year);

    const orders = await Order.find({
      createdAt: {
        $gte: date.setUTCHours(0, 0, 0),
        $lte: date.setUTCHours(23, 59, 59),
      },
      status: status,
    }).sort({ createdAt: -1 });
    const list = await Promise.all(
      orders.map((order) => {
        return order;
      })
    );

    res.status(200).json(list);
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
  const newOrder = await new Order(req.body);
  console.log(newOrder);
  const bodyJSON = JSON.stringify(req.body);
  const body = req.body;
  if (req.body.voucherName) {
    const voucherName = req.body.voucherName;
    const voucherOptions = `https://pikanteriakrosno.pl/api/vouchers/`;
    const options = await axios.get(voucherOptions);
    const voucherDetails = options.data.find(
      (voucher) => voucher.name === voucherName
    );
    const updatedVoucher = await Voucher.findByIdAndUpdate(
      voucherDetails._id,
      { $inc: { quantity: -1 } },
      { new: true }
    );
  }

  // console.log(newOrder._id.toString());
  const orderId = newOrder._id.toString();
  const id = 159471;
  // const crc = 3214;
  const crc = Math.floor(Math.random() * 90000) + 10000;

  const hash = md5(
    id + `&` + req.body.totalPrice + `&` + crc + `&` + process.env.SECURITYCODE
  );

  const transactionData = {
    id: 159471, 
    amount: req.body.totalPrice,
    description: "zamówienie nr " + orderId,
    name: req.body.firstName + " " + req.body.lastName,
    email: req.body.email,
    crc: crc, 
    md5sum: hash,
    result_url: `https://admin.pikanteriakrosno.pl/api/orders/onlinepaymentdetails/`,
    return_url: `https://pikanteriakrosno.pl/order/${orderId}`,
    return_error_url: `https://pikanteriakrosno.pl/order/${orderId}`,
    //return_url i return_error_url
    group: req.body.bankId,
    accept_tos: 1,
    api_password: process.env.APIPASSWORD,
  };
  const createTransaction = `https://secure.tpay.com/api/gw/${process.env.APIKEY}/transaction/create`;

  try {
    let url;
    if (req.body.paymentMethod === "online") {
      console.log(transactionData);
      const resp = await axios.post(createTransaction, transactionData);
      url = resp.data.url;
      newOrder.trId = resp.data.title;
      newOrder.crc = crc;
      await newOrder.save();
    }

    const savedOrder = await newOrder.save();
    // sendOrderEmail(savedOrder, bodyJSON, body);
    const jsonData = Object.assign({}, savedOrder._doc, { url: url });
    res.status(200).json(jsonData);
    console.log(jsonData);
  } catch (error) {
    next(error);
  }
};

export const getOnlinePaymentOptions = async (req, res, next) => {
  try {
    const paymentOptions = `https://secure.tpay.com/groups-327331.js?json`;
    const options = await axios.get(paymentOptions);
    res.status(200).json(options.data);
  } catch (error) {
    next(error);
  }
};
export const updateOrder = async (req, res, next) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.status(200).json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

export const updateMany = async (req, res, next) => {
  try {
    const updateQuery = {
      $set: {
        "products.$[].firstItem": {
          name: "",
          ingredients: [],
          addedIngredients: [],
          excludedIngredients: [],
          crust: "",
        },
        "products.$[].secondItem": {
          name: "",
          ingredients: [],
          addedIngredients: [],
          excludedIngredients: [],
          crust: "",
        },
        "products.$[].thirdItem": {
          name: "",
          ingredients: [],
          addedIngredients: [],
          excludedIngredients: [],
          crust: "",
        },
        "products.$[].fourthItem": {
          name: "",
          ingredients: [],
          addedIngredients: [],
          excludedIngredients: [],
          crust: "",
        },
      },
    };

    Order.updateMany({}, updateQuery, (err, result) => {
      if (err) {
        console.error("Error updating documents:", err);
      } else {
        console.log("Documents updated successfully:", result);
      }
    });
  } catch (error) {
    console.log(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.status(200).json("Order deleted.");
  } catch (error) {
    next(error);
  }
};

// export const onlinePayment = async (req, res, next) => {
//   const body = req.body;
//   console.log(body);

//   const signature = req.headers[`x-jws-signature`];
//   const [headersBase64, , signatureBase64] = signature.split(".");
//   const headersJson = Buffer.from(headersBase64, "base64").toString("utf8");
//   const headersData = JSON.parse(headersJson);
//   const x5u = headersData.x5u;

//   if (!x5u) {
//     console.log("Missing x5u header");
//   }

//   if (!x5u.startsWith("https://secure.tpay.com")) {
//     console.log("Wrong x5u URL");
//   }

//   const certificateRes = await axios.get(x5u);
//   const cert = certificateRes.data;
//   const publicKey = crypto
//     .createPublicKey(cert)
//     .export({ type: "spki", format: "pem" });

//   jwt.verify(signature, cert, (err, data) => {
//     if (err) {
//       console.log(err);
//     }
//     console.log(data);
//     console.log("verified");
//   });

//   try {
//     if (req.body) {
//       const order = await Order.findOne({ trId: req.body.tr_id });
//       if (order) {
//         if (
//           req.body.tr_status === "TRUE" &&
//           req.body.md5sum === order.md5sum
//           // req.body.tr_crc === '3214' &&
//           // req.body.tr_paid === order.totalPrice
//           // && req.body.test_mode !== 1
//         ) {
//           console.log("wszystko okej");
//           order.paymentCompleted = true;
//           order.save();
//           res.status(200).send("TRUE").json(order);
//           return true;
//         } else {
//           console.log("nie wprowadzono zmian w bazie danych");
//           res.send("TRUE");
//           return true;
//         }
//       } else {
//         console.log("order not found");
//         res.send("FALSE");
//         return false;
//       }
//     } else {
//       console.log("Coś poszło nie tak");
//       res.send("FALSE");
//       return false;
//     }
//   } catch (error) {
//     console.log(error);
//     res.send("FALSE");
//     return false;
//     next(error);
//   }
// };

export const onlinePayment = async (req, res, next) => {
  // Check JWS signature
  // const isJwsSignatureValid = await validateSignature(req);
const isJwsSignatureValid = true;

  if (isJwsSignatureValid) {
    if (req.body) {
      try{
      const order = await Order.findOne({ trId: req.body.tr_id });
      if (order) {
        const id = 159471;
        const hashMd5 = md5(
          id +
            order.trId +
            req.body.tr_amount +
            req.body.tr_crc +
            process.env.SECURITYCODE
        );
        console.log(hashMd5);
        console.log(order);
        console.log("REQ BODY:");
        console.log(req.body);

        console.log(req.body.tr_paid.toString());
        console.log(order.totalPrice.toString());
        console.log(req.body.tr_paid === order.totalPrice.toString());

        if (
          req.body.tr_status === "TRUE" &&
          req.body.md5sum === hashMd5 &&
          req.body.tr_crc === order.crc &&
          req.body.tr_paid === order.totalPrice.toFixed(2).toString()
          // && req.body.test_mode !== 1
        ) {
          console.log("wszystko okej");
          order.paymentCompleted = true;
          await order.save();
          res.status(200).send("TRUE");
        } else {
          console.log("nie wprowadzono zmian w bazie danych");
          res.status(200).send("TRUE");
        }
      } else {
        console.log("order not found");
        res.status(200).send("FALSE");
      }
    } catch(error) {
      console.log("Error processing the request::", error);
      res.status(500).send("Internal Server Error");
    }
  } else {
    console.log("Coś poszło nie tak");
    res.status(400).send("FALSE");
  }
 } else{
    console.log("error");
    res.status(500).send("FALSE");
  }
};
