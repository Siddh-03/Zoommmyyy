import httpStatus from "http-status";
import User from "../models/user.model.js";

// Resolves the user behind the "Authorization: Bearer <token>" header.
export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Authorization token required." });
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Authorization token required." });
    }

    const user = await User.findOne({ token });
    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .json({ message: "User not found for this token." });
    }

    req.user = user;
    next();
  } catch (error) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Server error.", error: error.message });
  }
};
