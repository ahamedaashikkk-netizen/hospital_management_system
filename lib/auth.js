const crypto = require('crypto');

exports.hash = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(password, salt, 64).toString('hex');
};

exports.verify = (password, stored) => {
  try {
    const [salt, key] = String(stored).split(':');
    const test = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(test, Buffer.from(key, 'hex'));
  } catch {
    return false;
  }
};
