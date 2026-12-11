import crypto from "node:crypto";
import httpStatus from "http-status";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Meeting from "../models/meeting.model.js";

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const getMe = async (req, res) => {
  const { _id, name, username } = req.user;
  res.status(httpStatus.OK).json({ user: { _id, id: _id, name, username } });
};

const login = async (req, res) => {
  const { username, password } = req.body || {};
  if (!isNonEmptyString(username) || !isNonEmptyString(password)) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Username or Password missing" });
  }
  try {
    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .json({ message: "User doesn't exist Please sign up" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Incorrect password or username" });
    }

    const token = crypto.randomBytes(20).toString("hex");
    user.token = token;
    await user.save();
    return res.status(httpStatus.OK).json({
      token,
      user: { id: user._id, name: user.name, username: user.username },
    });
  } catch (e) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong...! ${e.message}` });
  }
};

const register = async (req, res) => {
  const { name, username, password } = req.body || {};
  if (
    !isNonEmptyString(name) ||
    !isNonEmptyString(username) ||
    !isNonEmptyString(password)
  ) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Name, username and password are required" });
  }
  if (password.length < 6) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Password must be at least 6 characters long" });
  }

  try {
    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "User already Exists!" });
    }

    const hashedPass = await bcrypt.hash(password, 10);
    const newUser = new User({
      name: name.trim(),
      username: username.trim(),
      password: hashedPass,
    });

    await newUser.save();
    res
      .status(httpStatus.CREATED)
      .json({ message: "User created successfully!" });
  } catch (e) {
    // Two requests racing for the same username end up here.
    if (e?.code === 11000) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "User already Exists!" });
    }
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong ${e.message}` });
  }
};

const getUserHistory = async (req, res) => {
  try {
    const meetings = await Meeting.find({ user_id: req.user.username }).sort({
      date: -1,
    });
    res.status(httpStatus.OK).json(meetings);
  } catch (e) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong: ${e.message}` });
  }
};

const addToHistory = async (req, res) => {
  const { meetingCode } = req.body || {};
  if (!isNonEmptyString(meetingCode)) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Meeting code is required." });
  }

  try {
    const code = meetingCode.trim();
    const existingMeeting = await Meeting.findOne({
      user_id: req.user.username,
      meetingCode: code,
    });

    if (existingMeeting) {
      // Joining again moves the meeting back to the top of the history.
      existingMeeting.date = new Date();
      await existingMeeting.save();
      return res
        .status(httpStatus.OK)
        .json({ message: "Meeting already in history." });
    }

    const newMeeting = new Meeting({
      user_id: req.user.username,
      meetingCode: code,
    });
    await newMeeting.save();
    res
      .status(httpStatus.CREATED)
      .json({ message: "Meeting added to history successfully." });
  } catch (e) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong: ${e.message}` });
  }
};

const removeFromHistory = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Invalid history entry." });
  }

  try {
    // The user_id filter keeps people from deleting each other's entries.
    const deleted = await Meeting.findOneAndDelete({
      _id: id,
      user_id: req.user.username,
    });
    if (!deleted) {
      return res
        .status(httpStatus.NOT_FOUND)
        .json({ message: "History entry not found." });
    }
    res.status(httpStatus.OK).json({ message: "Removed from history." });
  } catch (e) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong: ${e.message}` });
  }
};

const clearHistory = async (req, res) => {
  try {
    const result = await Meeting.deleteMany({ user_id: req.user.username });
    res
      .status(httpStatus.OK)
      .json({ message: "History cleared.", deleted: result.deletedCount });
  } catch (e) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong: ${e.message}` });
  }
};

export {
  login,
  register,
  getUserHistory,
  addToHistory,
  removeFromHistory,
  clearHistory,
  getMe,
};
