// Utility functions for calculating days until expiry and status

const getDaysUntilExpiry = (expiryDate) => {
  const target = new Date(expiryDate);
  const today = new Date();
  const diffTime = target - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const getExpiryStatus = (expiryDate) => {
  const days = getDaysUntilExpiry(expiryDate);
  if (days < 0) return 'Expired';
  if (days <= 7) return 'Expiring Soon';
  return 'Fresh';
};

module.exports = {
  getDaysUntilExpiry,
  getExpiryStatus
};
