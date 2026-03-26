import jwt from "jsonwebtoken";

async function authUser(req, res, next) {
    const token = req.cookies?.token; // safer

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized",
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();
    } catch (err) {
        return res.status(401).json({
            message: "Invalid token",
        });
    }
}

export default authUser;