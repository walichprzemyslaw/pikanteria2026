import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendResetPasswordEmail } from "../utils/sendEmail.js";
import { createError } from "../utils/error.js";

export const updateUser = async (req, res, next) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.status(200).json(updatedUser);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json("User deleted.");
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

export const confirmUser = async (req, res, next) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body, isConfirmed: true },
      { new: true }
    );
    res.status(200).json(updatedUser).redirect(`http://localhost:3000/login/`);
  } catch (error) {
    next(error);
  }
};

export const forgetPassword = async (req, res, next) => {
  try{
  const user = await User.findOne({ email: req.body.email });
  if (!user) return next(createError(400, "Adres email nie jest powiązany z żadnym kontem"));

  const token = jwt.sign({ id: user._id }, process.env.JWT);
  const url = `http://localhost:3000/reset-password/${user._id}/${token}`;

  sendResetPasswordEmail(user, url);
  res.status(200).send("Email został wysłany");
} catch (error) {
    console.log(error);
    next(createError(400, "Coś poszło nie tak :("));
  }
}

export const resetPassword = async (req, res, next) => { 
  try {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(req.body.password, salt);

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body, password: hash },
      { new: true }
    );
    res.status(200).json(updatedUser);
  } catch (error) {
    next(error);
  }
}