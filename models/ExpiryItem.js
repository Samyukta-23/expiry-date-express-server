// Data model placeholder for Expiry Item

class ExpiryItem {
  constructor(id, name, category, expiryDate, quantity = 1, notes = '') {
    this.id = id;
    this.name = name;
    this.category = category;
    this.expiryDate = expiryDate;
    this.quantity = quantity;
    this.notes = notes;
    this.createdAt = new Date();
  }
}

module.exports = ExpiryItem;
