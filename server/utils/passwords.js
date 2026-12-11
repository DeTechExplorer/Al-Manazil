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
