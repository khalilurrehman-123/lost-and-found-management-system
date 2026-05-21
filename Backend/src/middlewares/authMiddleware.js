import jwt from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import User from "../models/user.model.js";

const protect = asyncHandler(async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      throw new apiError(401, "Not authorized, no token");
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    req.user = await User.findById(decoded.id || decoded.userId).select(
      "-password"
    );

    if (!req.user) {
      throw new apiError(401, "User no longer exists");
    }

    next();
  } catch (error) {
    throw new apiError(401, error?.message || "Not authorized");
  }
});

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new apiError(
        403,
        `Role "${req.user.role}" is not authorized to access this route`
      );
    }
    next();
  };
};

export default { protect, authorizeRoles };
