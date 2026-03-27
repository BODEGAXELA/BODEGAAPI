const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config/config');

const generateAccessToken = (user) => {
    return jwt.sign(
        {
            user_id: user.user_id,
            role_id: user.role_id || (user.role ? user.role.role_id : null),
            role: user.role ? user.role.role_name : null,
            branch_id: user.branch_id
        },
        config.tokens.accessSecret,
        {
            expiresIn: config.tokens.accessExpiration
        }

    );
};
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

module.exports = { generateAccessToken, generateRefreshToken };