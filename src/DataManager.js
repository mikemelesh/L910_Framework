const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class DataManager {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async readData() {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      throw new Error(`Failed to read data: ${error.message}`);
    }
  }

  async writeData(data) {
    try {
      await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
    } catch (error) {
      throw new Error(`Failed to write data: ${error.message}`);
    }
  }

  async getAll(key) {
    const data = await this.readData();
    return data[key] || [];
  }

  async getById(key, id) {
    const items = await this.getAll(key);
    return items.find(item => item.id === id);
  }

  async create(key, newItem) {
    const data = await this.readData();
    if (!data[key]) {
      data[key] = [];
    }
    
    newItem.id = this.generateId();
    data[key].push(newItem);
    
    await this.writeData(data);
    return newItem;
  }

  async update(key, id, updatedItem) {
    const data = await this.readData();
    const items = data[key] || [];
    const index = items.findIndex(item => item.id === id);

    if (index === -1) {
      throw new Error('Item not found');
    }

    items[index] = { ...updatedItem, id };
    data[key] = items;

    await this.writeData(data);
    return items[index];
  }

  async patch(key, id, updates) {
    const data = await this.readData();
    const items = data[key] || [];
    const index = items.findIndex(item => item.id === id);

    if (index === -1) {
      throw new Error('Item not found');
    }

    items[index] = { ...items[index], ...updates, id };
    data[key] = items;

    await this.writeData(data);
    return items[index];
  }

  async delete(key, id) {
    const data = await this.readData();
    const items = data[key] || [];
    const filteredItems = items.filter(item => item.id !== id);

    if (items.length === filteredItems.length) {
      throw new Error('Item not found');
    }

    data[key] = filteredItems;
    await this.writeData(data);
    return { id, deleted: true };
  }

  generateId() {
    return crypto.randomUUID();
  }
}

module.exports = DataManager;
