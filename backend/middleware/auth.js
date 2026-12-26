const jwt = require("jsonwebtoken");

// Login check: frontend har request ke saath token bhejta hai
// (Authorization: Bearer <token>). Token sahi hai to user ki
// id aur username req.user me daal kar aage bhej dete hain.
module.exports = function (req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: "Please log in first" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, username: decoded.username };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Session expired, please log in again" });
  }
};
