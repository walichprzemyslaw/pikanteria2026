import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { createError } from "../utils/error.js";
import { sendConfirmationEmail } from "../utils/sendEmail.js";
import jwt from "jsonwebtoken";

export const register = async (req, res, next) => {
  try {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(req.body.password, salt);

    const user = await User.findOne({ username: req.body.username });
    if (user) return next(createError(400, "Nazwa użytkownika już istnieje"));

    const email = await User.findOne({ email: req.body.email });
    if (email) return next(createError(400, "Adres email jest już zajęty"));

    const newUser = new User({
      ...req.body,
      password: hash,
    });

    sendConfirmationEmail(newUser);

    await newUser.save();
    res.status(200).send("Użytkownik został zarejestrowany");
  } catch (error) {
    console.log(error);
    next(createError(400, "Coś poszło nie tak :("));
  }
};

export const login = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.body.username });
    if (!user) return next(createError(404, "Nie znaleziono użytkownika"));

    const isPasswordCorrect = await bcrypt.compare(
      req.body.password,
      user.password
    );
    if (!isPasswordCorrect)
      return next(createError(400, "Nieprawidłowy login lub hasło"));

    if (user.isConfirmed === false)
      return next(createError(400, "Potwierdź swój adres email"));

    const token = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin },
      process.env.JWT
    );
 
    const { password, isAdmin, ...otherDetails } = user._doc;
    res
      .cookie("access_token", token, { httpOnly: true })
      .status(200)
      .json({ details: { ...otherDetails }, isAdmin });
  } catch (error) {
    console.log(error);
    next(createError(400, "Coś poszło nie tak :("));
  }
};

export const logout = (req, res, next) => {
  try {
    res.clearCookie("access_token");
    res.status(200).send("Użytkownik został wylogowany");
  } catch (error) {
    next(error);
  }
};
