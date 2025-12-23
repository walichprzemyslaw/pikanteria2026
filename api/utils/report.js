import { sendReportEmail } from "./sendEmail.js";
import Order from "../models/Order.js";
import Employee from "../models/Employee.js";

export const sendReport = async (req, res) => {
console.log(req.params);
console.log(Number(req.params.startDay));
console.log(Number(req.params.startMonth));

const startDay = Number(req.params.startDay)+1;
const startMonth = Number(req.params.startMonth)-1;
const startYear = Number(req.params.startYear);
const startDate = new Date(startYear, startMonth, startDay);

const endDay = Number(req.params.endDay)+1;
const endMonth = Number(req.params.endMonth)-1;
const endYear = Number(req.params.endYear);
const endDate = new Date(endYear, endMonth, endDay);

  startDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCHours(23, 59, 0);
  console.log(startDate);
  console.log(endDate);

  const email = req.params.email;

  let info =
    new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString();

  try {
    const date = new Date();

    const employees = await Employee.find({
      "workHistory.date": {
        $gte: startDate,
        $lte: endDate,
      },
    });
   // console.log(startDate);
   // console.log(endDate);

    const employeeList = await Promise.all(
      employees.map(async (employee) => {
        // Filter the workHistory entries based on the date range
        const filteredWorkHistory = employee.workHistory.filter((entry) => {
          const entryDate = new Date(entry.date);
          // console.log(entryDate);
          return entryDate >= startDate && entryDate <= endDate;
        });
        // console.log(filteredWorkHistory);

        // Calculate total hours worked for the employee within the date range
        const totalHoursWorked = filteredWorkHistory.reduce((total, entry) => {
          return total + (entry.hoursWorked || 0);
        }, 0);

        // Create a string with employee details
        const employeeString = `${employee.firstName} ${
          employee.lastName
        }: ${totalHoursWorked.toFixed(2)}h | Wypłata: ${(
          employee.salary * totalHoursWorked
        ).toFixed(2)}zł <br>`;

        return employeeString;
      })
    );

    const employeeInfoString = employeeList.join("\n");
   // console.log(employeeInfoString);

    const orders = await Order.find({
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    });
    // console.log(orders);
    const list = await Promise.all(
      orders.map((order) => {
        return order;
      })
    );

    const quantityMap = new Map();
    const valueMap = new Map();

    // Iterate through orders and aggregate product quantities and values
    orders.forEach((order) => {
      order.products.forEach((product) => {
        const productName = product.name;
        const quantity = product.quantity || 1; // Assuming a default quantity of 1 if not specified
        const price = product.price || 0; // Assuming a default price of 0 if not specified

        // Update the total quantity for the product
        if (!quantityMap.has(productName)) {
          quantityMap.set(productName, {
            name: productName,
            totalQuantity: 0,
          });
        }
        const currentQuantity = quantityMap.get(productName).totalQuantity;
        quantityMap.set(productName, {
          name: productName,
          totalQuantity: currentQuantity + quantity,
        });

        // Update the total value for the product
        if (!valueMap.has(productName)) {
          valueMap.set(productName, {
            name: productName,
            totalValue: 0,
          });
        }
        const currentValue = valueMap.get(productName).totalValue;
        valueMap.set(productName, {
          name: productName,
          totalValue: currentValue + quantity * price,
        });
      });
    });

    // Convert quantity map values to an array and sort by total quantity
    const sortedQuantityList = [...quantityMap.values()].sort(
      (a, b) => b.totalQuantity - a.totalQuantity
    );

    // Get the top 10 selling products by quantity
    const top10QuantityProducts = sortedQuantityList.slice(0, 50);

    // Convert value map values to an array and sort by total value
    const sortedValueList = [...valueMap.values()].sort(
      (a, b) => b.totalValue - a.totalValue
    );

    // Get the top 10 selling products by value
    const top10ValueProducts = sortedValueList.slice(0, 10);

    // Create strings for the top 10 selling products by quantity and by value
    const quantityString = top10QuantityProducts
      .map(
        (product) =>
          `${product.name} - liczba sztuk: ${product.totalQuantity}`
      )
      .join("\n");

    const valueString = top10ValueProducts
      .map((product) => `${product.name} - łączna wartość: ${product.totalValue.toFixed(2)}zł`)
      .join("\n");



      const addressMap = new Map();

      // Iterate through orders and aggregate orders by address
      orders.forEach((order) => {
        const address = `${order.street} ${order.homeNumber}`;
      
        if (!addressMap.has(address)) {
          addressMap.set(address, {
            address: address,
            totalOrders: 0,
          });
        }
      
        // Update the total orders for the address
        const currentTotalOrders = addressMap.get(address).totalOrders;
        addressMap.set(address, {
          address: address,
          totalOrders: currentTotalOrders + 1,
        });
      });
      
      // Convert address map values to an array and sort by total orders
      const sortedAddressList = [...addressMap.values()].sort(
        (a, b) => b.totalOrders - a.totalOrders
      );
      
      // Get the top 10 orders by address
      const top10OrdersByAddress = sortedAddressList.slice(0, 10);
      
      // Create a string representation of the top 10 orders by address
      const top10OrdersByAddressString = top10OrdersByAddress.map(
        (address) => `${address.address} - liczba zamówień: ${address.totalOrders}<br>`
      ).join('\n');
      
      // Now, top10OrdersByAddressString contains the top 10 orders by address as a string
      // console.log(top10OrdersByAddressString);  


    const dayTotal = list
      ?.filter(({ status }) => status !== "cancelled")
      .reduce(
        (total, currentValue) => (total = total + currentValue.totalPrice),
        0
      );
      const tipTotal = list
      ?.filter(({ status }) => status !== "cancelled")
      .reduce(
        (tip, currentValue) => (tip = tip + currentValue.tipAmount),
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

    startDate.setUTCHours(9, 0, 0);
    endDate.setUTCHours(10, 0, 0);
    info +=
      "<br> Raport za okres: " +
      startDate.toLocaleDateString() +
      " - " +
      endDate.toLocaleDateString();
    info += "<br> Łączny utarg: " + dayTotal.toFixed(2) + "zł";
    info += "<br> Napiwki: " + tipTotal.toFixed(2) + "zł";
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
    // info += "<br>Przepracowane godziny: <br>" + employeeInfoString;
    info += "<br>TOP10 zamawianych produktów: <br>" + quantityString;
    info += "<br>TOP10 wartościowych produktów: <br>" + valueString;
    info += "<br>TOP10 adresów: <br>" + top10OrdersByAddressString;


    // console.log(info);
    console.log(startDate);
    console.log(endDate);    
    console.log(startDate.toLocaleDateString());
    console.log(endDate.toLocaleDateString());
    // console.log(startDate.getDate()+"-"+endDate.getMonth()+"-"+endDate.getFullYear());
    console.log(info);
    // sendReportEmail(info, email);
    // res.status(200).json(orders);
  } catch (error) {
    console.log(error);
  }
};

export const sendReportPaycheck = async (req, res) => {
  const startDay = Number(req.params.startDay) + 1;
  const startMonth = Number(req.params.startMonth) - 1;
  const startYear = Number(req.params.startYear);
  const startDate = new Date(startYear, startMonth, startDay);

  const endDay = Number(req.params.endDay) + 1;
  const endMonth = Number(req.params.endMonth) - 1;
  const endYear = Number(req.params.endYear);
  const endDate = new Date(endYear, endMonth, endDay);

  startDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCHours(23, 59, 59, 999);

  const email = req.params.email;

  try {
    const employees = await Employee.find({
      "workHistory.date": {
        $gte: startDate,
        $lte: endDate,
      },
    });

    const employeeList = await Promise.all(
      employees.map(async (employee) => {
        // Filtrowanie historii pracy w danym zakresie
        const filteredWorkHistory = employee.workHistory.filter((entry) => {
          const entryDate = new Date(entry.date);
          return entryDate >= startDate && entryDate <= endDate;
        });

        const totalHoursWorked = filteredWorkHistory.reduce((total, entry) => {
          return total + (entry.hoursWorked || 0);
        }, 0);

        // Szczegóły dni pracy
        const workDetailsString = filteredWorkHistory
          .map((entry) => {
            const date = new Date(entry.date).toLocaleDateString("pl-PL");
            const start = entry.startTime || "brak";
            const end = entry.endTime || "brak";
            const hours = entry.hoursWorked?.toFixed(2) || "0.00";

            return `- ${date}: ${start} - ${end} (${hours}h)`;
          })
          .join("<br>");

        const totalPay = (employee.salary * totalHoursWorked).toFixed(2);

        const employeeString = `<b>${employee.firstName} ${employee.lastName}</b>: ${totalHoursWorked.toFixed(2)}h | Wypłata: ${totalPay}zł<br>${workDetailsString}<br><br>`;

        return employeeString;
      })
    );

    const info = employeeList.join("\n");

    // Możesz wysłać e-mailem lub zwrócić JSON
    await sendReportEmail(info, email);
    res.status(200).json(info);
    // console.log(finalReport);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Błąd podczas generowania raportu" });
  }
};
