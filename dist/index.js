// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
var MemStorage = class {
  users;
  pages;
  databases;
  databaseProperties;
  databaseRows;
  databaseRowValues;
  databaseViews;
  comments;
  permissions;
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.pages = /* @__PURE__ */ new Map();
    this.databases = /* @__PURE__ */ new Map();
    this.databaseProperties = /* @__PURE__ */ new Map();
    this.databaseRows = /* @__PURE__ */ new Map();
    this.databaseRowValues = /* @__PURE__ */ new Map();
    this.databaseViews = /* @__PURE__ */ new Map();
    this.comments = /* @__PURE__ */ new Map();
    this.permissions = /* @__PURE__ */ new Map();
    this.createDefaultUser();
  }
  async createDefaultUser() {
    const defaultUser = {
      id: "default-user-id",
      email: "usuario@notion.com",
      username: "Usuario Padr\xE3o",
      password: "hashed-password",
      avatar: null,
      fullName: "Usu\xE1rio do Sistema",
      preferences: null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.users.set("default-user-id", defaultUser);
  }
  async getUser(id) {
    return this.users.get(id);
  }
  async getUserByUsername(username) {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }
  async createUser(insertUser) {
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const user = {
      ...insertUser,
      id,
      avatar: null,
      fullName: insertUser.fullName || null,
      preferences: null,
      createdAt: now,
      updatedAt: now
    };
    this.users.set(id, user);
    return user;
  }
  // Page operations
  async createPage(page) {
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const defaultUserId = "default-user-id";
    const newPage = {
      ...page,
      id,
      title: page.title || "Untitled",
      emoji: page.emoji || null,
      cover: page.cover || null,
      slug: page.slug || null,
      type: page.type || "page",
      parentId: page.parentId || null,
      workspaceId: page.workspaceId,
      createdBy: page.createdBy || defaultUserId,
      lastEditedBy: page.lastEditedBy || defaultUserId,
      isArchived: page.isArchived || false,
      isPublished: page.isPublished || false,
      isFavorite: page.isFavorite || false,
      order: page.order || 0,
      properties: page.properties || null,
      createdAt: now,
      updatedAt: now
    };
    this.pages.set(id, newPage);
    return newPage;
  }
  async getPage(id) {
    return this.pages.get(id);
  }
  async getAllPages() {
    return Array.from(this.pages.values());
  }
  async updatePage(id, updates) {
    const page = this.pages.get(id);
    if (!page) return void 0;
    const { id: _id, createdAt: _createdAt, createdBy: _createdBy, workspaceId: _workspaceId, ...safeUpdates } = updates;
    const defaultUserId = "default-user-id";
    const updatedPage = {
      ...page,
      ...safeUpdates,
      lastEditedBy: safeUpdates.lastEditedBy || defaultUserId,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.pages.set(id, updatedPage);
    return updatedPage;
  }
  async deletePage(id) {
    const deleted = this.pages.delete(id);
    if (deleted) {
      const childPages = Array.from(this.pages.values()).filter((p) => p.parentId === id);
      for (const childPage of childPages) {
        await this.deletePage(childPage.id);
      }
      const databases = Array.from(this.databases.values()).filter((d) => d.pageId === id);
      for (const database of databases) {
        await this.deleteDatabase(database.id);
      }
    }
    return deleted;
  }
  // Database operations
  async createDatabase(database) {
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const newDatabase = {
      ...database,
      id,
      title: database.title || "Untitled Database",
      cover: null,
      icon: database.icon || null,
      description: database.description || null,
      createdAt: now,
      updatedAt: now
    };
    this.databases.set(id, newDatabase);
    return newDatabase;
  }
  async getDatabase(id) {
    return this.databases.get(id);
  }
  async updateDatabase(id, updates) {
    const database = this.databases.get(id);
    if (!database) return void 0;
    const updatedDatabase = {
      ...database,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.databases.set(id, updatedDatabase);
    return updatedDatabase;
  }
  async deleteDatabase(id) {
    const deleted = this.databases.delete(id);
    if (deleted) {
      const propertiesToDelete = Array.from(this.databaseProperties.keys()).filter((propId) => {
        const prop = this.databaseProperties.get(propId);
        return prop?.databaseId === id;
      });
      const rowsToDelete = Array.from(this.databaseRows.keys()).filter((rowId) => {
        const row = this.databaseRows.get(rowId);
        return row?.databaseId === id;
      });
      const viewsToDelete = Array.from(this.databaseViews.keys()).filter((viewId) => {
        const view = this.databaseViews.get(viewId);
        return view?.databaseId === id;
      });
      for (const propId of propertiesToDelete) {
        await this.deleteDatabaseProperty(propId);
      }
      for (const rowId of rowsToDelete) {
        await this.deleteDatabaseRow(rowId);
      }
      for (const viewId of viewsToDelete) {
        await this.deleteDatabaseView(viewId);
      }
    }
    return deleted;
  }
  // Database Properties operations
  async createDatabaseProperty(property) {
    if (!this.databases.has(property.databaseId)) {
      throw new Error(`Database with id ${property.databaseId} does not exist`);
    }
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const newProperty = {
      ...property,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.databaseProperties.set(id, newProperty);
    return newProperty;
  }
  async getDatabaseProperties(databaseId) {
    return Array.from(this.databaseProperties.values()).filter(
      (prop) => prop.databaseId === databaseId
    );
  }
  async updateDatabaseProperty(id, updates) {
    const property = this.databaseProperties.get(id);
    if (!property) return void 0;
    if (updates.databaseId && updates.databaseId !== property.databaseId) {
      if (!this.databases.has(updates.databaseId)) {
        throw new Error(`Target database with id ${updates.databaseId} does not exist`);
      }
      const valuesToDelete = Array.from(this.databaseRowValues.keys()).filter((valueId) => {
        const value = this.databaseRowValues.get(valueId);
        return value?.propertyId === id;
      });
      valuesToDelete.forEach((valueId) => this.databaseRowValues.delete(valueId));
    }
    const updatedProperty = {
      ...property,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.databaseProperties.set(id, updatedProperty);
    return updatedProperty;
  }
  async deleteDatabaseProperty(id) {
    const deleted = this.databaseProperties.delete(id);
    if (deleted) {
      const valuesToDelete = Array.from(this.databaseRowValues.keys()).filter((valueId) => {
        const value = this.databaseRowValues.get(valueId);
        return value?.propertyId === id;
      });
      valuesToDelete.forEach((valueId) => this.databaseRowValues.delete(valueId));
    }
    return deleted;
  }
  // Database Rows operations
  async createDatabaseRow(row) {
    if (!this.databases.has(row.databaseId)) {
      throw new Error(`Database with id ${row.databaseId} does not exist`);
    }
    let orderValue = row.order;
    if (orderValue === void 0) {
      const existingRows = Array.from(this.databaseRows.values()).filter(
        (r) => r.databaseId === row.databaseId
      );
      const maxOrder = existingRows.reduce((max, r) => {
        const rowOrder = r.order ?? 0;
        return Math.max(max, rowOrder);
      }, -1);
      orderValue = maxOrder + 1;
    }
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const defaultUserId = "default-user-id";
    const newRow = {
      ...row,
      id,
      order: orderValue,
      createdBy: row.createdBy || defaultUserId,
      lastEditedBy: row.lastEditedBy || defaultUserId,
      createdAt: now,
      updatedAt: now
    };
    this.databaseRows.set(id, newRow);
    return newRow;
  }
  async getDatabaseRows(databaseId) {
    const rows = Array.from(this.databaseRows.values()).filter(
      (row) => row.databaseId === databaseId
    );
    return rows.sort((a, b) => {
      const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
    });
  }
  async updateDatabaseRow(id, updates) {
    const row = this.databaseRows.get(id);
    if (!row) return void 0;
    if (updates.databaseId && updates.databaseId !== row.databaseId) {
      if (!this.databases.has(updates.databaseId)) {
        throw new Error(`Target database with id ${updates.databaseId} does not exist`);
      }
      const valuesToDelete = Array.from(this.databaseRowValues.keys()).filter((valueId) => {
        const value = this.databaseRowValues.get(valueId);
        return value?.rowId === id;
      });
      valuesToDelete.forEach((valueId) => this.databaseRowValues.delete(valueId));
    }
    const defaultUserId = "default-user-id";
    const updatedRow = {
      ...row,
      ...updates,
      lastEditedBy: updates.lastEditedBy || defaultUserId,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.databaseRows.set(id, updatedRow);
    return updatedRow;
  }
  async deleteDatabaseRow(id) {
    const deleted = this.databaseRows.delete(id);
    if (deleted) {
      const valuesToDelete = Array.from(this.databaseRowValues.keys()).filter((valueId) => {
        const value = this.databaseRowValues.get(valueId);
        return value?.rowId === id;
      });
      valuesToDelete.forEach((valueId) => this.databaseRowValues.delete(valueId));
    }
    return deleted;
  }
  // Batch operations for CSV import
  async createDatabaseRowsBatch(databaseId, rowsData) {
    if (!this.databases.has(databaseId)) {
      throw new Error(`Database with id ${databaseId} does not exist`);
    }
    const defaultUserId = "default-user-id";
    const now = /* @__PURE__ */ new Date();
    const rows = [];
    for (const rowData of rowsData) {
      const id = randomUUID();
      const newRow = {
        ...rowData,
        id,
        databaseId,
        createdBy: rowData.createdBy || defaultUserId,
        lastEditedBy: rowData.lastEditedBy || defaultUserId,
        createdAt: now,
        updatedAt: now
      };
      this.databaseRows.set(id, newRow);
      rows.push(newRow);
    }
    return rows;
  }
  async setRowValuesBatch(rowId, values) {
    const row = this.databaseRows.get(rowId);
    if (!row) {
      throw new Error(`Row with id ${rowId} does not exist`);
    }
    const now = /* @__PURE__ */ new Date();
    const rowValues = [];
    for (const { propertyId, value } of values) {
      const property = this.databaseProperties.get(propertyId);
      if (!property) {
        throw new Error(`Property with id ${propertyId} does not exist`);
      }
      if (row.databaseId !== property.databaseId) {
        throw new Error(`Row ${rowId} and property ${propertyId} belong to different databases`);
      }
      const id = randomUUID();
      const rowValue = {
        id,
        rowId,
        propertyId,
        value,
        createdAt: now,
        updatedAt: now
      };
      const existingKey = Array.from(this.databaseRowValues.keys()).find((key) => {
        const existing = this.databaseRowValues.get(key);
        return existing?.rowId === rowId && existing?.propertyId === propertyId;
      });
      if (existingKey) {
        this.databaseRowValues.delete(existingKey);
      }
      this.databaseRowValues.set(id, rowValue);
      rowValues.push(rowValue);
    }
    return rowValues;
  }
  // Query operations for filters and sorts
  async queryDatabaseRows(databaseId, query) {
    let rows = Array.from(this.databaseRows.values()).filter(
      (row) => row.databaseId === databaseId
    );
    if (query.filter) {
      rows = rows.filter((row) => this.matchesFilter(row, query.filter));
    }
    const total = rows.length;
    if (query.sort && query.sort.length > 0) {
      rows = this.sortRows(rows, query.sort);
    }
    const offset = query.offset || 0;
    const limit = query.limit || 100;
    const paginatedRows = rows.slice(offset, offset + limit);
    const rowValues = /* @__PURE__ */ new Map();
    for (const row of paginatedRows) {
      const values = await this.getRowValues(row.id);
      rowValues.set(row.id, values);
    }
    return { rows: paginatedRows, total, rowValues };
  }
  // Helper method to match a row against a filter
  matchesFilter(row, filter) {
    if (!filter) return true;
    if (filter.and && Array.isArray(filter.and)) {
      return filter.and.every((f) => this.matchesFilter(row, f));
    }
    if (filter.or && Array.isArray(filter.or)) {
      return filter.or.some((f) => this.matchesFilter(row, f));
    }
    if (filter.property && filter.operator && filter.value !== void 0) {
      const rowValues = Array.from(this.databaseRowValues.values()).filter(
        (v) => v.rowId === row.id && this.databaseProperties.get(v.propertyId)?.name === filter.property
      );
      if (rowValues.length === 0) {
        return filter.operator === "is_empty";
      }
      const value = rowValues[0]?.value;
      switch (filter.operator) {
        case "equals":
        case "=":
          return value === filter.value;
        case "not_equals":
        case "!=":
          return value !== filter.value;
        case "contains":
          return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
        case "not_contains":
          return !String(value).toLowerCase().includes(String(filter.value).toLowerCase());
        case "starts_with":
          return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
        case "ends_with":
          return String(value).toLowerCase().endsWith(String(filter.value).toLowerCase());
        case "is_empty":
          return !value || value === "";
        case "is_not_empty":
          return value && value !== "";
        case "greater_than":
        case ">":
          return Number(value) > Number(filter.value);
        case "less_than":
        case "<":
          return Number(value) < Number(filter.value);
        case "greater_than_or_equal":
        case ">=":
          return Number(value) >= Number(filter.value);
        case "less_than_or_equal":
        case "<=":
          return Number(value) <= Number(filter.value);
        default:
          return true;
      }
    }
    return true;
  }
  // Helper method to sort rows
  sortRows(rows, sorts) {
    return [...rows].sort((a, b) => {
      for (const sort of sorts) {
        const aValues = Array.from(this.databaseRowValues.values()).filter(
          (v) => v.rowId === a.id && this.databaseProperties.get(v.propertyId)?.name === sort.property
        );
        const bValues = Array.from(this.databaseRowValues.values()).filter(
          (v) => v.rowId === b.id && this.databaseProperties.get(v.propertyId)?.name === sort.property
        );
        const aValue = aValues[0]?.value ?? "";
        const bValue = bValues[0]?.value ?? "";
        let comparison = 0;
        const aNum = Number(aValue);
        const bNum = Number(bValue);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          comparison = aNum - bNum;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }
        if (comparison !== 0) {
          return sort.direction === "asc" ? comparison : -comparison;
        }
      }
      return 0;
    });
  }
  // Database Row Values operations
  async setRowValue(rowId, propertyId, value) {
    const row = this.databaseRows.get(rowId);
    const property = this.databaseProperties.get(propertyId);
    if (!row) {
      throw new Error(`Row with id ${rowId} does not exist`);
    }
    if (!property) {
      throw new Error(`Property with id ${propertyId} does not exist`);
    }
    if (row.databaseId !== property.databaseId) {
      throw new Error(`Row ${rowId} and property ${propertyId} belong to different databases`);
    }
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const rowValue = {
      id,
      rowId,
      propertyId,
      value,
      createdAt: now,
      updatedAt: now
    };
    const existingKey = Array.from(this.databaseRowValues.keys()).find((key) => {
      const existing = this.databaseRowValues.get(key);
      return existing?.rowId === rowId && existing?.propertyId === propertyId;
    });
    if (existingKey) {
      this.databaseRowValues.delete(existingKey);
    }
    this.databaseRowValues.set(id, rowValue);
    return rowValue;
  }
  async getRowValues(rowId) {
    return Array.from(this.databaseRowValues.values()).filter(
      (value) => value.rowId === rowId
    );
  }
  async deleteRowValue(rowId, propertyId) {
    const key = Array.from(this.databaseRowValues.keys()).find((key2) => {
      const value = this.databaseRowValues.get(key2);
      return value?.rowId === rowId && value?.propertyId === propertyId;
    });
    return key ? this.databaseRowValues.delete(key) : false;
  }
  // Database Views operations
  async createDatabaseView(view) {
    if (!this.databases.has(view.databaseId)) {
      throw new Error(`Database with id ${view.databaseId} does not exist`);
    }
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const newView = {
      ...view,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.databaseViews.set(id, newView);
    return newView;
  }
  async getDatabaseViews(databaseId) {
    return Array.from(this.databaseViews.values()).filter(
      (view) => view.databaseId === databaseId
    );
  }
  async updateDatabaseView(id, updates) {
    const view = this.databaseViews.get(id);
    if (!view) return void 0;
    if (updates.databaseId && updates.databaseId !== view.databaseId) {
      if (!this.databases.has(updates.databaseId)) {
        throw new Error(`Target database with id ${updates.databaseId} does not exist`);
      }
    }
    const updatedView = {
      ...view,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.databaseViews.set(id, updatedView);
    return updatedView;
  }
  async deleteDatabaseView(id) {
    return this.databaseViews.delete(id);
  }
  // Comments operations
  async createComment(comment) {
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const newComment = {
      ...comment,
      id,
      createdAt: now,
      updatedAt: now,
      resolvedBy: null,
      resolvedAt: null
    };
    this.comments.set(id, newComment);
    return newComment;
  }
  async getComments(pageId) {
    return Array.from(this.comments.values()).filter(
      (comment) => comment.pageId === pageId
    );
  }
  async updateComment(id, updates) {
    const comment = this.comments.get(id);
    if (!comment) return void 0;
    const updatedComment = {
      ...comment,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.comments.set(id, updatedComment);
    return updatedComment;
  }
  async deleteComment(id) {
    return this.comments.delete(id);
  }
  async resolveComment(id, resolvedBy) {
    const comment = this.comments.get(id);
    if (!comment) return void 0;
    const resolvedComment = {
      ...comment,
      resolvedBy,
      resolvedAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.comments.set(id, resolvedComment);
    return resolvedComment;
  }
  // Permissions operations
  async createPermission(permission) {
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const newPermission = {
      ...permission,
      id,
      createdAt: now
    };
    this.permissions.set(id, newPermission);
    return newPermission;
  }
  async getPermissions(pageId) {
    return Array.from(this.permissions.values()).filter(
      (permission) => permission.pageId === pageId
    );
  }
  async updatePermission(id, updates) {
    const permission = this.permissions.get(id);
    if (!permission) return void 0;
    const updatedPermission = {
      ...permission,
      ...updates
    };
    this.permissions.set(id, updatedPermission);
    return updatedPermission;
  }
  async deletePermission(id) {
    return this.permissions.delete(id);
  }
  async createPublicLink(pageId, data) {
    const publicId = randomUUID();
    return this.createPermission({
      pageId,
      userId: null,
      role: data.role,
      type: "public_link",
      publicId,
      createdBy: data.createdBy
    });
  }
  async getPageByPublicId(publicId) {
    const permission = Array.from(this.permissions.values()).find(
      (p) => p.publicId === publicId && p.type === "public_link"
    );
    if (!permission) return null;
    return { pageId: permission.pageId, role: permission.role };
  }
};
var PersistentMemStorage = class extends MemStorage {
  dataFile;
  autosaveEnabled = true;
  constructor(dataFile = "./data/storage.json") {
    super();
    this.dataFile = path.resolve(dataFile);
    this.loadData();
  }
  async loadData() {
    try {
      const dataDir = path.dirname(this.dataFile);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (fs.existsSync(this.dataFile)) {
        const data = JSON.parse(fs.readFileSync(this.dataFile, "utf-8"));
        if (data.users) {
          for (const [id, userData] of Object.entries(data.users)) {
            const user = userData;
            if (user.createdAt) user.createdAt = new Date(user.createdAt);
            if (user.updatedAt) user.updatedAt = new Date(user.updatedAt);
            this.users.set(id, user);
          }
        }
        if (data.pages) {
          for (const [id, pageData] of Object.entries(data.pages)) {
            const page = pageData;
            if (page.createdAt) page.createdAt = new Date(page.createdAt);
            if (page.updatedAt) page.updatedAt = new Date(page.updatedAt);
            this.pages.set(id, page);
          }
        }
        if (data.databases) {
          for (const [id, databaseData] of Object.entries(data.databases)) {
            const database = databaseData;
            if (database.createdAt) database.createdAt = new Date(database.createdAt);
            if (database.updatedAt) database.updatedAt = new Date(database.updatedAt);
            this.databases.set(id, database);
          }
        }
        if (data.databaseProperties) {
          for (const [id, propData] of Object.entries(data.databaseProperties)) {
            const prop = propData;
            if (prop.createdAt) prop.createdAt = new Date(prop.createdAt);
            if (prop.updatedAt) prop.updatedAt = new Date(prop.updatedAt);
            this.databaseProperties.set(id, prop);
          }
        }
        if (data.databaseRows) {
          for (const [id, rowData] of Object.entries(data.databaseRows)) {
            const row = rowData;
            if (row.createdAt) row.createdAt = new Date(row.createdAt);
            if (row.updatedAt) row.updatedAt = new Date(row.updatedAt);
            this.databaseRows.set(id, row);
          }
        }
        if (data.databaseRowValues) {
          for (const [id, valueData] of Object.entries(data.databaseRowValues)) {
            const value = valueData;
            if (value.createdAt) value.createdAt = new Date(value.createdAt);
            if (value.updatedAt) value.updatedAt = new Date(value.updatedAt);
            this.databaseRowValues.set(id, value);
          }
        }
        if (data.databaseViews) {
          for (const [id, viewData] of Object.entries(data.databaseViews)) {
            const view = viewData;
            if (view.createdAt) view.createdAt = new Date(view.createdAt);
            if (view.updatedAt) view.updatedAt = new Date(view.updatedAt);
            this.databaseViews.set(id, view);
          }
        }
        console.log(`\u{1F4C1} Dados carregados de ${this.dataFile} (com hidrata\xE7\xE3o de datas)`);
      } else {
        console.log(`\u{1F4C1} Arquivo de dados n\xE3o existe, iniciando com dados limpos: ${this.dataFile}`);
      }
    } catch (error) {
      console.error(`\u274C Erro ao carregar dados de ${this.dataFile}:`, error);
    }
  }
  async saveData() {
    if (!this.autosaveEnabled) return;
    try {
      const data = {
        users: Object.fromEntries(this.users),
        pages: Object.fromEntries(this.pages),
        databases: Object.fromEntries(this.databases),
        databaseProperties: Object.fromEntries(this.databaseProperties),
        databaseRows: Object.fromEntries(this.databaseRows),
        databaseRowValues: Object.fromEntries(this.databaseRowValues),
        databaseViews: Object.fromEntries(this.databaseViews),
        lastSaved: (/* @__PURE__ */ new Date()).toISOString()
      };
      const dataDir = path.dirname(this.dataFile);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      await fs.promises.writeFile(this.dataFile, JSON.stringify(data, null, 2), "utf-8");
      console.log(`\u{1F4BE} Dados salvos em ${this.dataFile} (async)`);
    } catch (error) {
      console.error(`\u274C Erro ao salvar dados em ${this.dataFile}:`, error);
    }
  }
  // Override all create/update/delete methods to trigger autosave
  async createUser(insertUser) {
    const result = await super.createUser(insertUser);
    await this.saveData();
    return result;
  }
  async createPage(page) {
    const result = await super.createPage(page);
    await this.saveData();
    return result;
  }
  async updatePage(id, updates) {
    const result = await super.updatePage(id, updates);
    if (result) await this.saveData();
    return result;
  }
  async deletePage(id) {
    const result = await super.deletePage(id);
    if (result) await this.saveData();
    return result;
  }
  async createDatabase(database) {
    const result = await super.createDatabase(database);
    await this.saveData();
    return result;
  }
  async updateDatabase(id, updates) {
    const result = await super.updateDatabase(id, updates);
    if (result) await this.saveData();
    return result;
  }
  async deleteDatabase(id) {
    const result = await super.deleteDatabase(id);
    if (result) await this.saveData();
    return result;
  }
  async createDatabaseProperty(property) {
    const result = await super.createDatabaseProperty(property);
    await this.saveData();
    return result;
  }
  async updateDatabaseProperty(id, updates) {
    const result = await super.updateDatabaseProperty(id, updates);
    if (result) await this.saveData();
    return result;
  }
  async deleteDatabaseProperty(id) {
    const result = await super.deleteDatabaseProperty(id);
    if (result) await this.saveData();
    return result;
  }
  async createDatabaseRow(row) {
    const result = await super.createDatabaseRow(row);
    await this.saveData();
    return result;
  }
  async updateDatabaseRow(id, updates) {
    const result = await super.updateDatabaseRow(id, updates);
    if (result) await this.saveData();
    return result;
  }
  async deleteDatabaseRow(id) {
    const result = await super.deleteDatabaseRow(id);
    if (result) await this.saveData();
    return result;
  }
  async setRowValue(rowId, propertyId, value) {
    const result = await super.setRowValue(rowId, propertyId, value);
    await this.saveData();
    return result;
  }
  async deleteRowValue(rowId, propertyId) {
    const result = await super.deleteRowValue(rowId, propertyId);
    if (result) await this.saveData();
    return result;
  }
  async createDatabaseView(view) {
    const result = await super.createDatabaseView(view);
    await this.saveData();
    return result;
  }
  async updateDatabaseView(id, updates) {
    const result = await super.updateDatabaseView(id, updates);
    if (result) await this.saveData();
    return result;
  }
  async deleteDatabaseView(id) {
    const result = await super.deleteDatabaseView(id);
    if (result) await this.saveData();
    return result;
  }
  // Utility methods
  async backup(backupPath) {
    const backup = backupPath || `${this.dataFile}.backup.${Date.now()}.json`;
    await this.saveDataTo(backup);
    console.log(`\u{1F504} Backup criado em ${backup}`);
  }
  async saveDataTo(filePath) {
    const data = {
      users: Object.fromEntries(this.users),
      databases: Object.fromEntries(this.databases),
      databaseProperties: Object.fromEntries(this.databaseProperties),
      databaseRows: Object.fromEntries(this.databaseRows),
      databaseRowValues: Object.fromEntries(this.databaseRowValues),
      databaseViews: Object.fromEntries(this.databaseViews),
      backupCreated: (/* @__PURE__ */ new Date()).toISOString()
    };
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  }
  disableAutosave() {
    this.autosaveEnabled = false;
  }
  enableAutosave() {
    this.autosaveEnabled = true;
  }
};
var storage = new PersistentMemStorage();

// server/routes.ts
import { z } from "zod";
import multer from "multer";
import { parse } from "csv-parse";
var createPageSchema = z.object({
  title: z.string().optional(),
  emoji: z.string().nullable().optional(),
  cover: z.string().nullable().optional(),
  slug: z.string().nullable().optional(),
  type: z.enum(["page", "database"]).optional(),
  parentId: z.string().nullable().optional(),
  workspaceId: z.string(),
  lastEditedBy: z.string().optional(),
  isFavorite: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  order: z.number().optional(),
  properties: z.unknown().nullable().optional()
});
var updatePageSchema = z.object({
  title: z.string().optional(),
  emoji: z.string().nullable().optional(),
  cover: z.string().nullable().optional(),
  slug: z.string().nullable().optional(),
  type: z.enum(["page", "database"]).optional(),
  parentId: z.string().nullable().optional(),
  isFavorite: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  order: z.number().optional(),
  properties: z.unknown().nullable().optional()
});
var upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"));
    }
  }
});
function inferPropertyType(values) {
  if (values.length === 0) return "rich_text";
  const sample = values[0];
  if (/^(true|false|yes|no|sim|não|0|1)$/i.test(sample)) {
    return "checkbox";
  }
  if (/^-?\d+\.?\d*$/.test(sample)) {
    return "number";
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(sample) || /^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(sample)) {
    return "date";
  }
  if (/^https?:\/\//.test(sample)) {
    return "url";
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sample)) {
    return "email";
  }
  return "rich_text";
}
function coerceValue(value, type) {
  if (!value || value === "") return value;
  if (type === "checkbox") {
    return /^(true|yes|sim|1)$/i.test(value);
  }
  if (type === "number") {
    const num = Number(value);
    return !isNaN(num) ? num : value;
  }
  return value;
}
async function registerRoutes(app2) {
  app2.post("/api/pages", async (req, res) => {
    try {
      const validatedData = createPageSchema.parse(req.body);
      if (validatedData.parentId) {
        const parentPage = await storage.getPage(validatedData.parentId);
        if (!parentPage) {
          return res.status(400).json({ error: "Parent page not found" });
        }
        if (parentPage.workspaceId !== validatedData.workspaceId) {
          return res.status(400).json({ error: "Parent page must belong to the same workspace" });
        }
      }
      const defaultUserId = "default-user-id";
      const pageData = {
        title: validatedData.title || "Untitled",
        emoji: validatedData.emoji ?? null,
        cover: validatedData.cover ?? null,
        slug: validatedData.slug ?? null,
        type: validatedData.type || "page",
        parentId: validatedData.parentId ?? null,
        workspaceId: validatedData.workspaceId,
        createdBy: defaultUserId,
        lastEditedBy: validatedData.lastEditedBy || defaultUserId,
        isFavorite: validatedData.isFavorite ?? false,
        isArchived: validatedData.isArchived ?? false,
        isPublished: validatedData.isPublished ?? false,
        order: validatedData.order ?? 0,
        properties: validatedData.properties ?? null
      };
      const page = await storage.createPage(pageData);
      res.json(page);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create page" });
    }
  });
  app2.get("/api/pages/:id", async (req, res) => {
    try {
      const page = await storage.getPage(req.params.id);
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: "Failed to get page" });
    }
  });
  app2.get("/api/pages", async (req, res) => {
    try {
      const pages = await storage.getAllPages();
      res.json(pages);
    } catch (error) {
      res.status(500).json({ error: "Failed to get pages" });
    }
  });
  app2.put("/api/pages/:id", async (req, res) => {
    try {
      const validatedData = updatePageSchema.parse(req.body);
      const currentPage = await storage.getPage(req.params.id);
      if (!currentPage) {
        return res.status(404).json({ error: "Page not found" });
      }
      if (validatedData.parentId) {
        const parentPage = await storage.getPage(validatedData.parentId);
        if (!parentPage) {
          return res.status(400).json({ error: "Parent page not found" });
        }
        if (validatedData.parentId === req.params.id) {
          return res.status(400).json({ error: "Page cannot be its own parent" });
        }
        if (parentPage.workspaceId !== currentPage.workspaceId) {
          return res.status(400).json({ error: "Parent page must belong to the same workspace" });
        }
      }
      const page = await storage.updatePage(req.params.id, validatedData);
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update page" });
    }
  });
  app2.delete("/api/pages/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePage(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete page" });
    }
  });
  app2.post("/api/databases", async (req, res) => {
    try {
      const database = await storage.createDatabase(req.body);
      res.json(database);
    } catch (error) {
      res.status(500).json({ error: "Failed to create database" });
    }
  });
  app2.get("/api/databases/:id", async (req, res) => {
    try {
      const database = await storage.getDatabase(req.params.id);
      if (!database) {
        return res.status(404).json({ error: "Database not found" });
      }
      res.json(database);
    } catch (error) {
      res.status(500).json({ error: "Failed to get database" });
    }
  });
  app2.put("/api/databases/:id", async (req, res) => {
    try {
      const database = await storage.updateDatabase(req.params.id, req.body);
      if (!database) {
        return res.status(404).json({ error: "Database not found" });
      }
      res.json(database);
    } catch (error) {
      res.status(500).json({ error: "Failed to update database" });
    }
  });
  app2.delete("/api/databases/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDatabase(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Database not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete database" });
    }
  });
  app2.post("/api/databases/:id/import", upload.single("file"), async (req, res) => {
    try {
      const databaseId = req.params.id;
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const database = await storage.getDatabase(databaseId);
      if (!database) {
        return res.status(404).json({ error: "Database not found" });
      }
      const records = [];
      const parser = parse(file.buffer, {
        relax_quotes: true,
        relax_column_count: true,
        skip_empty_lines: true,
        trim: true,
        bom: true
      });
      for await (const record of parser) {
        records.push(record);
      }
      if (records.length === 0) {
        return res.status(400).json({ error: "CSV file is empty" });
      }
      const headers = records[0].map((h) => {
        const clean = h.replace(/[^\w\s\u00C0-\u017F]/g, "").trim();
        return clean || "Coluna";
      });
      const uniqueHeaders = [];
      const headerCounts = /* @__PURE__ */ new Map();
      for (const header of headers) {
        const count = headerCounts.get(header) || 0;
        const uniqueName = count > 0 ? `${header} ${count + 1}` : header;
        uniqueHeaders.push(uniqueName);
        headerCounts.set(header, count + 1);
      }
      const dataRows = records.slice(1);
      const propertyTypes = [];
      const properties = [];
      for (let i = 0; i < uniqueHeaders.length; i++) {
        const samples = dataRows.slice(0, 5).map((row) => row[i] || "").filter((v) => v);
        const inferredType = samples.length > 0 ? inferPropertyType(samples) : "rich_text";
        const type = i === 0 && (uniqueHeaders[i].toLowerCase().includes("nome") || uniqueHeaders[i].toLowerCase().includes("title")) ? "title" : inferredType;
        const property = await storage.createDatabaseProperty({
          databaseId,
          name: uniqueHeaders[i],
          type,
          // Type assertion for inferred types
          options: {},
          order: i
        });
        properties.push(property);
        propertyTypes.push(type);
      }
      const BATCH_SIZE = 100;
      const totalImported = { rows: 0, values: 0 };
      for (let i = 0; i < dataRows.length; i += BATCH_SIZE) {
        const batchData = dataRows.slice(i, i + BATCH_SIZE);
        const rowsToCreate = batchData.map((_, idx) => ({
          databaseId,
          pageId: null,
          order: i + idx,
          createdBy: "default-user-id",
          lastEditedBy: "default-user-id"
        }));
        const createdRows = await storage.createDatabaseRowsBatch(databaseId, rowsToCreate);
        for (let j = 0; j < createdRows.length; j++) {
          const row = createdRows[j];
          const rowData = batchData[j];
          const values = properties.map((prop, idx) => ({
            propertyId: prop.id,
            value: coerceValue(rowData[idx] || "", propertyTypes[idx])
          })).filter((v) => v.value !== "");
          if (values.length > 0) {
            await storage.setRowValuesBatch(row.id, values);
            totalImported.values += values.length;
          }
        }
        totalImported.rows += createdRows.length;
      }
      res.json({
        success: true,
        imported: {
          rows: totalImported.rows,
          properties: properties.length,
          values: totalImported.values
        },
        properties: properties.map((p) => ({ id: p.id, name: p.name, type: p.type }))
      });
    } catch (error) {
      console.error("CSV import error:", error);
      res.status(500).json({
        error: "Failed to import CSV",
        message: error.message
      });
    }
  });
  app2.post("/api/databases/:id/query", async (req, res) => {
    try {
      const databaseId = req.params.id;
      const { filter, sort, limit, offset } = req.body;
      const database = await storage.getDatabase(databaseId);
      if (!database) {
        return res.status(404).json({ error: "Database not found" });
      }
      const result = await storage.queryDatabaseRows(databaseId, {
        filter,
        sort,
        limit: limit || 100,
        offset: offset || 0
      });
      const rowValuesObject = {};
      result.rowValues.forEach((values, rowId) => {
        rowValuesObject[rowId] = values;
      });
      res.json({
        rows: result.rows,
        rowValues: rowValuesObject,
        total: result.total,
        limit: limit || 100,
        offset: offset || 0
      });
    } catch (error) {
      console.error("Query error:", error);
      res.status(500).json({
        error: "Failed to query database",
        message: error.message
      });
    }
  });
  app2.post("/api/databases/:databaseId/properties", async (req, res) => {
    try {
      const property = await storage.createDatabaseProperty({
        ...req.body,
        databaseId: req.params.databaseId
      });
      res.json(property);
    } catch (error) {
      res.status(500).json({ error: "Failed to create property" });
    }
  });
  app2.get("/api/databases/:databaseId/properties", async (req, res) => {
    try {
      const properties = await storage.getDatabaseProperties(req.params.databaseId);
      res.json(properties);
    } catch (error) {
      res.status(500).json({ error: "Failed to get properties" });
    }
  });
  app2.put("/api/properties/:id", async (req, res) => {
    try {
      const property = await storage.updateDatabaseProperty(req.params.id, req.body);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      res.status(500).json({ error: "Failed to update property" });
    }
  });
  app2.delete("/api/properties/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDatabaseProperty(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete property" });
    }
  });
  app2.post("/api/databases/:databaseId/rows", async (req, res) => {
    try {
      const row = await storage.createDatabaseRow({
        ...req.body,
        databaseId: req.params.databaseId
      });
      res.json({
        ...row,
        properties: {}
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create row" });
    }
  });
  app2.get("/api/databases/:databaseId/rows", async (req, res) => {
    try {
      const rows = await storage.getDatabaseRows(req.params.databaseId);
      const rowsWithProperties = await Promise.all(
        rows.map(async (row) => {
          const values = await storage.getRowValues(row.id);
          const properties = {};
          for (const value of values) {
            properties[value.propertyId] = value.value;
          }
          return {
            ...row,
            properties
          };
        })
      );
      res.json(rowsWithProperties);
    } catch (error) {
      res.status(500).json({ error: "Failed to get rows" });
    }
  });
  app2.put("/api/rows/:id", async (req, res) => {
    try {
      const row = await storage.updateDatabaseRow(req.params.id, req.body);
      if (!row) {
        return res.status(404).json({ error: "Row not found" });
      }
      res.json(row);
    } catch (error) {
      res.status(500).json({ error: "Failed to update row" });
    }
  });
  app2.delete("/api/rows/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDatabaseRow(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Row not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete row" });
    }
  });
  app2.put("/api/rows/:rowId/values/:propertyId", async (req, res) => {
    try {
      const value = await storage.setRowValue(req.params.rowId, req.params.propertyId, req.body.value);
      res.json(value);
    } catch (error) {
      res.status(500).json({ error: "Failed to set row value" });
    }
  });
  app2.get("/api/rows/:rowId/values", async (req, res) => {
    try {
      const values = await storage.getRowValues(req.params.rowId);
      res.json(values);
    } catch (error) {
      res.status(500).json({ error: "Failed to get row values" });
    }
  });
  app2.delete("/api/rows/:rowId/values/:propertyId", async (req, res) => {
    try {
      const deleted = await storage.deleteRowValue(req.params.rowId, req.params.propertyId);
      if (!deleted) {
        return res.status(404).json({ error: "Row value not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete row value" });
    }
  });
  app2.post("/api/databases/:databaseId/views", async (req, res) => {
    try {
      const view = await storage.createDatabaseView({
        ...req.body,
        databaseId: req.params.databaseId
      });
      res.json(view);
    } catch (error) {
      res.status(500).json({ error: "Failed to create view" });
    }
  });
  app2.get("/api/databases/:databaseId/views", async (req, res) => {
    try {
      const views = await storage.getDatabaseViews(req.params.databaseId);
      res.json(views);
    } catch (error) {
      res.status(500).json({ error: "Failed to get views" });
    }
  });
  app2.put("/api/views/:id", async (req, res) => {
    try {
      const view = await storage.updateDatabaseView(req.params.id, req.body);
      if (!view) {
        return res.status(404).json({ error: "View not found" });
      }
      res.json(view);
    } catch (error) {
      res.status(500).json({ error: "Failed to update view" });
    }
  });
  app2.delete("/api/views/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDatabaseView(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "View not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete view" });
    }
  });
  app2.post("/api/pages/:pageId/comments", async (req, res) => {
    try {
      const comment = await storage.createComment({
        ...req.body,
        pageId: req.params.pageId
      });
      res.json(comment);
    } catch (error) {
      res.status(500).json({ error: "Failed to create comment" });
    }
  });
  app2.get("/api/pages/:pageId/comments", async (req, res) => {
    try {
      const comments = await storage.getComments(req.params.pageId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Failed to get comments" });
    }
  });
  app2.put("/api/comments/:id", async (req, res) => {
    try {
      const comment = await storage.updateComment(req.params.id, req.body);
      if (!comment) {
        return res.status(404).json({ error: "Comment not found" });
      }
      res.json(comment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update comment" });
    }
  });
  app2.delete("/api/comments/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteComment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Comment not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });
  app2.post("/api/comments/:id/resolve", async (req, res) => {
    try {
      const comment = await storage.resolveComment(req.params.id, req.body.resolvedBy);
      if (!comment) {
        return res.status(404).json({ error: "Comment not found" });
      }
      res.json(comment);
    } catch (error) {
      res.status(500).json({ error: "Failed to resolve comment" });
    }
  });
  app2.post("/api/pages/:pageId/permissions", async (req, res) => {
    try {
      const permission = await storage.createPermission({
        ...req.body,
        pageId: req.params.pageId
      });
      res.json(permission);
    } catch (error) {
      res.status(500).json({ error: "Failed to create permission" });
    }
  });
  app2.get("/api/pages/:pageId/permissions", async (req, res) => {
    try {
      const permissions = await storage.getPermissions(req.params.pageId);
      res.json(permissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to get permissions" });
    }
  });
  app2.put("/api/permissions/:id", async (req, res) => {
    try {
      const permission = await storage.updatePermission(req.params.id, req.body);
      if (!permission) {
        return res.status(404).json({ error: "Permission not found" });
      }
      res.json(permission);
    } catch (error) {
      res.status(500).json({ error: "Failed to update permission" });
    }
  });
  app2.delete("/api/permissions/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePermission(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Permission not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete permission" });
    }
  });
  app2.post("/api/pages/:pageId/public-link", async (req, res) => {
    try {
      const publicLink = await storage.createPublicLink(req.params.pageId, req.body);
      res.json(publicLink);
    } catch (error) {
      res.status(500).json({ error: "Failed to create public link" });
    }
  });
  app2.get("/api/public/:publicId", async (req, res) => {
    try {
      const page = await storage.getPageByPublicId(req.params.publicId);
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: "Failed to get public page" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs2 from "fs";
import path3 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path2 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path2.resolve(path2.dirname(new URL(import.meta.url).pathname), "client", "src"),
      "@shared": path2.resolve(path2.dirname(new URL(import.meta.url).pathname), "shared"),
      "@assets": path2.resolve(path2.dirname(new URL(import.meta.url).pathname), "attached_assets")
    }
  },
  root: path2.resolve(path2.dirname(new URL(import.meta.url).pathname), "client"),
  build: {
    outDir: path2.resolve(path2.dirname(new URL(import.meta.url).pathname), "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: "0.0.0.0",
    port: 5e3,
    allowedHosts: true,
    hmr: {
      clientPort: 443
    },
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path3.resolve(
        path3.dirname(new URL(import.meta.url).pathname),
        "..",
        "client",
        "index.html"
      );
      let template = await fs2.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path3.resolve(path3.dirname(new URL(import.meta.url).pathname), "public");
  if (!fs2.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
