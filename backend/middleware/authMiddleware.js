const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            req.user = decoded;

            next();

        } catch (error) {
            return res.status(401).json({
                message: 'Not authorized, invalid token'
            });
        }
    } else {
        return res.status(401).json({
            message: 'Not authorized, no token provided'
        });
    }
};

// Check whether user is Admin
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({
            message: 'Access denied. Admin only.'
        });
    }
};

module.exports = { protect, admin };