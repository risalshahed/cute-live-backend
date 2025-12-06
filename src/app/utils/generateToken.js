// import jwt from "jsonwebtoken";

// export const generateAccessToken = (user) => {
//   return jwt.sign(
//     { uid: user.uid, agencyId: user.agencyId, role: user.role },
//     process.env.JWT_ACCESS_SECRET,
//     { expiresIn: "15m" }
//   );
// };

// export const generateRefreshToken = (user) => {
//   return jwt.sign(
//     { uid: user.uid, agencyId: user.agencyId, role: user.role },
//     process.env.JWT_REFRESH_SECRET,
//     { expiresIn: "7d" }
//   );
// };



import jwt from "jsonwebtoken";

export const generateAccessToken = (user) => {
  return jwt.sign(
    { uid: user.uid, role: user.role, agencyId: user.agencyId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    { uid: user.uid },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN }
  );
};
