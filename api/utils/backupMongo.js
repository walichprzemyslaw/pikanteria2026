import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { sendBackupEmail } from "./sendEmail.js";
import Order from "../models/Order.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_NAME = "pikanteria";
const ARCHIVE_PATH = path.join(__dirname, `${DB_NAME}2.gzip`);

export const backupMongoDB = async (req, res) => {
  let info =
    new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString();

  try {
    const date = new Date();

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

    const dayTotal = list
      ?.filter(({ status }) => status !== "cancelled")
      .reduce(
        (total, currentValue) => (total = total + currentValue.totalPrice),
        0
      );
    const quantityTotal = list
      ?.filter(({ status }) => status !== "cancelled")
      .reduce(
        (total, currentValue) =>
          (total =
            total +
            currentValue.products?.reduce(
              (total2, currentValue2) =>
                (total2 = total2 + currentValue2.quantity),
              0
            )),
        0
      );

    const listPizza = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(({ category }) => category === "pizza")
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const listBurgery = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(({ category }) => category === "burgery")
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const listZapiekanki = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(({ category }) => category === "zapiekanki")
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const listSalatki = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(({ category }) => category === "sałatki")
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const listDodatki = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(({ category }) => category === "dodatki")
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const list3Pizza = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" &&
              (name === "3x ⌀30cm Pizza" || name === "3x ⌀40cm Pizza")
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );
    const list3Burger = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" && name === "3x Burger"
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );
    const list3Zapiekanka = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" && name === "3x Zapiekanka"
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const list4Zapiekanka = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" &&
              name === "4x Zapiekanka + 2x Frytki + 20x Nuggetsy"
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );
    const list4Burger = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" &&
              name === "4x Burger + 2x Frytki + 20x Nuggetsy"
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );
    const list4Pizza = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" &&
              name === "4x ⌀30cm Pizza + 6x Frytki + 3x Sos"
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );
    const list2Pizza2Burger = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" &&
              name === "2x ⌀40cm Pizza + 2x Burger + 3x Frytki + 20x Nuggetsy"
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );
    const list2Pizza2Zapiekanka = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(
            ({ name, category }) =>
              category === "promocje" &&
              name ===
                "2x ⌀40cm Pizza + 2x Zapiekanka + 4x Frytki + 10x Nuggetsy + 3x Sos"
          )
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const listPromocje = list
      ?.filter(({ status }) => status !== "cancelled")
      .map((order) =>
        order.products
          .filter(({ category }) => category === "promocje")
          .reduce((sum, record) => sum + record.quantity, 0)
      );

    const pizzaTotal = listPizza?.reduce((sum, a) => sum + a, 0);
    const burgeryTotal = listBurgery?.reduce((sum, a) => sum + a, 0);
    const zapiekankiTotal = listZapiekanki?.reduce((sum, a) => sum + a, 0);
    const salatkiTotal = listSalatki?.reduce((sum, a) => sum + a, 0);
    const dodatkiTotal = listDodatki?.reduce((sum, a) => sum + a, 0);
    const pizza3 = list3Pizza?.reduce((sum, a) => sum + a, 0);
    const pizza4 = list4Pizza?.reduce((sum, a) => sum + a, 0);
    const burger3 = list3Burger?.reduce((sum, a) => sum + a, 0);
    const burger4 = list4Burger?.reduce((sum, a) => sum + a, 0);
    const zapiekanka3 = list3Zapiekanka?.reduce((sum, a) => sum + a, 0);
    const zapiekanka4 = list4Zapiekanka?.reduce((sum, a) => sum + a, 0);
    const pizza2burger2 = list2Pizza2Burger?.reduce((sum, a) => sum + a, 0);
    const pizza2zapiekanka2 = list2Pizza2Zapiekanka?.reduce(
      (sum, a) => sum + a,
      0
    );
    const promocjeTotal = listPromocje?.reduce((sum, a) => sum + a, 0);

    const gotowka = list
      ?.filter(
        ({ paymentMethod, status }) =>
          paymentMethod === "cash" && status !== "cancelled"
      )
      .reduce((sum, record) => sum + record.totalPrice, 0);

    const terminal = list
      ?.filter(
        ({ paymentMethod, status }) =>
          paymentMethod === "terminal" && status !== "cancelled"
      )
      .reduce((sum, record) => sum + record.totalPrice, 0);

    const online = list
      ?.filter(
        ({ paymentMethod, status }) =>
          paymentMethod === "online" && status !== "cancelled"
      )
      .reduce((sum, record) => sum + record.totalPrice, 0);

      const pyszne = list
      ?.filter(
        ({ paymentMethod, status }) =>
          paymentMethod === "pyszne" && status !== "cancelled"
      )
      .reduce((sum, record) => sum + record.totalPrice, 0);

    info += "<br> Łączny utarg: " + dayTotal.toFixed(2) + "zł";
    info += "<br> Gotówka: " + gotowka.toFixed(2) + "zł";
    info += "<br> Płatność kartą: " + terminal.toFixed(2) + "zł";
    info += "<br> Płatność online: " + online.toFixed(2) + "zł";
    info += "<br> Płatność pyszne: " + pyszne.toFixed(2) + "zł";
    info +=
      "<br> Liczba sztuk: " +
      (quantityTotal -
        dodatkiTotal -
        promocjeTotal +
        3 * pizza3 +
        4 * pizza4 +
        3 * burger3 +
        4 * burger4 +
        3 * zapiekanka3 +
        4 * zapiekanka4 +
        4 * pizza2burger2 +
        4 * pizza2zapiekanka2);
    info +=
      "<br> Pizza: " +
      (pizzaTotal +
        3 * pizza3 +
        4 * pizza4 +
        2 * pizza2burger2 +
        2 * pizza2zapiekanka2) +
      " sztuk";
    info +=
      "<br> Burgery: " +
      (burgeryTotal + 3 * burger3 + 4 * burger4 + 2 * pizza2burger2) +
      " sztuk";
    info +=
      "<br> Zapiekanki: " +
      (zapiekankiTotal +
        3 * zapiekanka3 +
        4 * zapiekanka4 +
        2 * pizza2zapiekanka2) +
      " sztuk";
    info += "<br> Sałatki: " + salatkiTotal + " sztuk <br>";
  } catch (error) {
    console.log(error);
  }

  console.log(__filename);
  console.log(__dirname);
  let log = "";
  const child = spawn("mongodump", [
    `--uri=${process.env.BACKUP}`,
    `--archive=${ARCHIVE_PATH}`,
    `--gzip`,
  ]);

  child.stdout.on("data", (data) => {
    // console.log("stdout:\n", Buffer.from(data).toString());
    log += "<br> " + Buffer.from(data).toString() + "<br>";
  });
  child.stderr.on("data", (data) => {
    // console.log("stderr:\n", Buffer.from(data).toString());
    log += "<br> " + Buffer.from(data).toString() + "<br>";
  });
  child.on("error", (error) => {
    // console.log("error:\n", Buffer.from(error).toString());
    log += "<br> " + Buffer.from(data).toString() + "<br>";
  });
  child.on("exit", (code, signal) => {
    if (code) {
      console.log("Process exit with code:", code);
    } else {
      if (signal) {
        console.log("Process killed with singal:", signal);
      } else {
        console.log("Backup is successfull");
        console.log(log);
        sendBackupEmail(info, log);
      }
    }
  });
};
