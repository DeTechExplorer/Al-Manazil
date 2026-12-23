import bcrypt from "bcryptjs";
import crypto from "crypto";

// Compared against when no account matches, so a login takes about as long
// whether or not the email exists.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString("hex"), 10);

export const passwordMatches = (password, hash) =>
    bcrypt.compare(password, hash || DUMMY_HASH);

export const passwordProblem = (password) => {
    if (typeof password !== "string" || password.length < 8) {
        return "Password must be at least 8 characters";
    }
    if (password.length > 128) {
        return "Password must be 128 characters or fewer";
    }
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
        return "Password must include uppercase, lowercase, and a number";
    }
    return null;
};
