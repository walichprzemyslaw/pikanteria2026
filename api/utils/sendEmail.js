import nodemailer from "nodemailer";
import nodemailerSendgrid from "nodemailer-sendgrid";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
dotenv.config();

const transport = nodemailer.createTransport(
  nodemailerSendgrid({
    apiKey: process.env.SENDGRID,
  })
);

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAILUSER,
    pass: process.env.GMAILPASS,
  },
});

export const sendConfirmationEmail = async (user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT);

  const url = `http://localhost:8800/api/users/confirm/${user._id}/${token}`;

  transport
    .sendMail({
      from: "Pikanteria Krosno <pikanteriakrosno@gmail.com>",
      to: `${user.firstName} <${user.email}>`,
      subject: "Potwierdź adres email",
      html: `Cześć ${user.firstName},\n\n <a href=${url}>Kliknij tutaj</a> w celu potwierdzenia swojego adresu email.`,
    })
    .then(() => {
      console.log("Email sent");
    })
    .catch((error) => {
      console.log(error);
    });
};

export const sendResetPasswordEmail = async (user, url) => {
  transport
    .sendMail({
      from: "Pikanteria Krosno <pikanteriakrosno@gmail.com>",
      to: `${user.firstName} <${user.email}>`,
      subject: "Zresetuj swoje hasło",
      html: `Cześć ${user.firstName},\n\n <a href=${url}>Kliknij tutaj</a> w celu zresetowania swojego hasła. Jeśli nie chcesz zmieniać swojego hasła, zignoruj tę wiadomość.`,
    })
    .then(() => {
      console.log("Email sent");
    })
    .catch((error) => {
      console.log(error);
    });
};

export const sendOrderEmail = async (order, bodyJSON, body) => {
  const url = `https://pikanteriakrosno.pl/order/${order._id}`;

  transporter
    .sendMail({
      from: `Pikanteria Krosno <pikanteriakrosno@gmail.com>`,
      to: `${order.firstName} <${order.email}>`,
      subject: "Nowe zamówienie",
      html: `Cześć ${order.firstName}, otrzymaliśmy od Ciebie nowe zamówienie.\n\n <a href=${url}>Kliknij tutaj</a> żeby sprawdzić jego szczegóły.`,
    })
    .then(() => {
      console.log("Email sent");
    })
    .catch((error) => {
      console.log(error);
    });

const emailBody = `
<div style="font-family: Arial, sans-serif; margin-bottom: 20px; padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
<span style="font-size: 12px; margin: 0;">
${body.delivery === true ? `dostawa` :`odbiór osobisty`} ${body.deliveryTime}<br>
${body.phone ? `tel ${body.phone}<br>` : ``}
${body.street || body.homeNumber || body.city ? `Adres: ${body.street} ${body.homeNumber}, ${body.city}<br>` : ``}
${body.deliveryCost > 0 ? `Koszt dostawy: ${body.deliveryCost}<br>` : ``}
${body.tipAmount > 0 ? `Napiwek: ${body.deliveryCost}<br>` : ``}
${body.discountAmount > 0 ? `Rabat: ${body.discountAmount}<br>` : ``}
Łączna kwota: ${body.totalPrice} | ${body.paymentMethod}<br>
</span>
</div>
PRODUKTY:<br>
    ${body.products?.map((cartItem) => `
    <div style="font-family: Arial, sans-serif; margin-bottom: 5px; padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
        <span style="font-size: 12px; margin: 0;">
            ${`<img src="${cartItem.img}" style="width: 50px; height: 50px;" /> ${cartItem.quantity}x ${cartItem.size} ${cartItem.name} ${cartItem.price}`.trim()}<br>
            ${cartItem.crust.length > 0 ? `<strong>Ciasto:</strong> ${cartItem.crust}<br>` : ''}
            ${cartItem.drink.length > 0 ? `<strong>Napój:</strong> ${cartItem.drink}<br>` : ''}
            ${cartItem.taste.length > 0 ? `<strong>Smak:</strong> ${cartItem.taste}<br>` : ''}
 
            ${cartItem.addedIngredients.length > 0 ? `<strong>Dodatki:</strong> ${cartItem.addedIngredients.join(", ")}<br>` : ''}
            ${cartItem.excludedIngredients.length > 0 ? `<strong>Minus:</strong> ${cartItem.excludedIngredients.join(", ")}<br>` : ''}
  
            ${cartItem.firstHalf.name ? `<strong>Pierwsza połowa:</strong> ${cartItem.firstHalf.name}<br>` : ''}
            ${cartItem.firstHalf.addedIngredients.length > 0 ? `<strong>Dodatki:</strong> ${cartItem.firstHalf.addedIngredients.join(", ")}<br>` : ''}
            ${cartItem.firstHalf.excludedIngredients.length > 0 ? `<strong>Minus:</strong> ${cartItem.firstHalf.excludedIngredients.join(", ")}<br>` : ''}
  
            ${cartItem.secondHalf.name ? `<strong>Druga połowa:</strong> ${cartItem.secondHalf.name}<br>` : ''}
            ${cartItem.secondHalf.addedIngredients2.length > 0 ? `<strong>Dodatki:</strong> ${cartItem.secondHalf.addedIngredients2.join(", ")}<br>` : ''}
            ${cartItem.secondHalf.excludedIngredients2.length > 0 ? `<strong>Minus:</strong> ${cartItem.secondHalf.excludedIngredients2.join(", ")}<br>` : ''}

            ${cartItem.firstItem.name ? `<strong>Pierwszy produkt:</strong> ${cartItem.firstItem.name}<br>` : ''}
            ${cartItem.firstItem.crust ? `<strong>Ciasto:</strong> ${cartItem.firstItem.crust}<br>` : ''}
            ${cartItem.firstItem.addedIngredients.length > 0 ? `<strong>Dodatki:</strong> ${cartItem.firstItem.addedIngredients.join(", ")}<br>` : ''}
            ${cartItem.firstItem.excludedIngredients.length > 0 ? `<strong>Minus:</strong> ${cartItem.firstItem.excludedIngredients.join(", ")}<br>` : ''}
  
            ${cartItem.secondItem.name ? `<strong>Drugi produkt:</strong> ${cartItem.secondItem.name}<br>` : ''}
            ${cartItem.secondItem.crust ? `<strong>Ciasto:</strong> ${cartItem.secondItem.crust}<br>` : ''}
            ${cartItem.secondItem.addedIngredients.length > 0 ? `<strong>Dodatki:</strong> ${cartItem.secondItem.addedIngredients.join(", ")}<br>` : ''}
            ${cartItem.secondItem.excludedIngredients.length > 0 ? `<strong>Minus:</strong> ${cartItem.secondItem.excludedIngredients.join(", ")}<br>` : ''}
  
            ${cartItem.thirdItem.name ? `<strong>Trzeci produkt:</strong> ${cartItem.thirdItem.name}<br>` : ''}
            ${cartItem.thirdItem.crust ? `<strong>Ciasto:</strong> ${cartItem.thirdItem.crust}<br>` : ''}
            ${cartItem.thirdItem.addedIngredients.length > 0 ? `<strong>Dodatki:</strong> ${cartItem.thirdItem.addedIngredients.join(", ")}<br>` : ''}
            ${cartItem.thirdItem.excludedIngredients.length > 0 ? `<strong>Minus:</strong> ${cartItem.thirdItem.excludedIngredients.join(", ")}<br>` : ''}
  
            ${cartItem.fourthItem.name ? `<strong>Czwarty produkt:</strong> ${cartItem.fourthItem.name}<br>` : ''}
            ${cartItem.fourthItem.crust ? `<strong>Ciasto:</strong> ${cartItem.fourthItem.crust}<br>` : ''}
            ${cartItem.fourthItem.addedIngredients.length > 0 ? `<strong>Dodatki:</strong> ${cartItem.fourthItem.addedIngredients.join(", ")}<br>` : ''}
            ${cartItem.fourthItem.excludedIngredients.length > 0 ? `<strong>Minus:</strong> ${cartItem.fourthItem.excludedIngredients.join(", ")}<br>` : ''}
  
        </span>
    </div>
    `).join('')}
`;



  transporter
    .sendMail({
      from: `Pikanteria Krosno <pikanteriakrosno@gmail.com>`,
      to: `Admin <pikanteriakrosno@gmail.com>`,
      subject: `Nowe zamówienie ${order._id}`,
      html: `Nowe zamówienie.\n\n <a href=${url}>Kliknij tutaj</a> żeby sprawdzić jego szczegóły. <br><br>
      ${emailBody}
      <br><br><pre>${bodyJSON}</pre> `,
    })
    .then(() => {
      console.log("Email to admin sent");
    })
    .catch((error) => {
      console.log(error);
    });
};

export const sendBackupEmail = async (info, log) => {
  console.log("Backup sended by mail");
  transporter
    .sendMail({
      from: `Pikanteria Krosno <pikanteriakrosno@gmail.com>`,
      to: `Przemysław Walich <walich1995@gmail.com>`,
      subject: "Mongo Backup",
      html: `Backup bazy danych zakończony pomyślnie. <br><br> ${info} <br><br> ${log}`,
      attachments: [
        {
          path: "./utils/pikanteria.gzip",
        },
      ],
    })
    .then(() => {
      console.log("Email sent");
    })
    .catch((error) => {
      console.log(error);
    });
};

export const sendReportEmail = async (info, email) => {
  console.log("Report sended by mail");
  transporter
    .sendMail({
      from: `Pikanteria Krosno <pikanteriakrosno@gmail.com>`,
      to: `Admin <${email}>`,
      subject: "Raport",
      html: `Raport wykonany pomyślnie. <br><br> ${info} <br><br>`,
    })
    .then(() => {
      console.log("Email sent");
    })
    .catch((error) => {
      console.log(error);
    });
}; 
