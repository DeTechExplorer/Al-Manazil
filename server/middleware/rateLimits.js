import { rateLimit } from "express-rate-limit";

const tooMany = { message: "Too many attempts. Please wait a few minutes and try again." };
const byIpAndEmail = (req) => `${req.ip}|${typeof req.body?.email === "string" ? req.body.email : ""}`;

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: byIpAndEmail,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: tooMany,
});

export const codeRequestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    keyGenerator: byIpAndEmail,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: tooMany,
});

export const codeRequestIpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: tooMany,
});

export const codeCheckLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    keyGenerator: byIpAndEmail,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: tooMany,
});
