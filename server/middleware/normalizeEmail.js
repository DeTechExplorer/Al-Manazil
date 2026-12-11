const normalizeEmail = (req, res, next) => {
    if (req.body && typeof req.body.email === "string") {
        req.body.email = req.body.email.trim().toLowerCase();
    }
    next();
};

export default normalizeEmail;
