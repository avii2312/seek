import mysql, { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';

// Simple ID generator (compatible with CUID format)
function generateId(): string {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
  let id = 'c';
  for (let i = 0; i < 24; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

// Convert Date objects to MySQL datetime format
function toMySQLDate(value: any): any {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 19).replace('T', ' ');
  }
  return value;
}

// Convert values in object to MySQL format
function convertToMySQLValues(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(convertToMySQLValues);
  if (typeof obj !== 'object') return toMySQLDate(obj);
  
  const result: any = {};
  for (const key in obj) {
    result[key] = convertToMySQLValues(obj[key]);
  }
  return result;
}

const pool: Pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'seekho',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Helper to convert camelCase to snake_case for SQL
function toSnakeCase(str: string): string {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

// Helper to convert snake_case to camelCase from SQL results
function toCamelCase(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(toCamelCase);
  if (typeof obj !== 'object') return obj;
  
  const result: any = {};
  for (const key in obj) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    const value = obj[key];
    result[camelKey] = value instanceof Buffer 
      ? value.toString('utf-8') 
      : (typeof value === 'object' ? toCamelCase(value) : value);
  }
  return result;
}

// Convert camelCase object to snake_case for SQL
function toSnakeCaseObj(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(toSnakeCaseObj);
  if (typeof obj !== 'object') return obj;
  
  const result: any = {};
  for (const key in obj) {
    const snakeKey = toSnakeCase(key);
    const value = obj[key];
    result[snakeKey] = typeof value === 'object' && value !== null ? toSnakeCaseObj(value) : value;
  }
  return result;
}

// Database wrapper that provides Prisma-like interface
export const db = {
  // User operations
  user: {
    findUnique: async (args: { where: any; include?: any; select?: any }) => {
      const { where, include, select } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      let query = `SELECT * FROM user WHERE ${conditions} LIMIT 1`;
      const [rows] = await pool.execute(query, values);
      const row = (rows as RowDataPacket[])[0];
      if (!row) return null;
      
      let user = toCamelCase(row);
      
      // Handle select - only return selected fields
      if (select) {
        const selectedFields: any = {};
        for (const key in select) {
          if (select[key] === true && user[key] !== undefined) {
            selectedFields[key] = user[key];
          }
        }
        user = selectedFields;
      }
      
      // Include related data
      if (include) {
        if (include.teachSkills) {
          const [skills] = await pool.execute(
            'SELECT ts.*, s.name as skill_name, s.category as skill_category FROM teachskill ts JOIN skill s ON ts.skill_id = s.id WHERE ts.user_id = ?',
            [user.id]
          );
          user.teachSkills = (skills as RowDataPacket[]).map((s: any) => ({
            id: s.id,
            level: s.level,
            skill: {
              id: s.skill_id,
              name: s.skill_name,
              category: s.skill_category
            }
          }));
        }
        if (include.learnSkills) {
          const [skills] = await pool.execute(
            'SELECT ls.*, s.name as skill_name, s.category as skill_category FROM learnskill ls JOIN skill s ON ls.skill_id = s.id WHERE ls.user_id = ?',
            [user.id]
          );
          user.learnSkills = (skills as RowDataPacket[]).map((s: any) => ({
            id: s.id,
            level: s.level,
            skill: {
              id: s.skill_id,
              name: s.skill_name,
              category: s.skill_category
            }
          }));
        }
      }
      
      return user;
    },
    
    findFirst: async (args: { where?: any; include?: any }) => {
      const result = await db.user.findUnique({ where: args.where, include: args.include });
      return result;
    },
    
    findMany: async (args?: { where?: any; include?: any; orderBy?: any; take?: number; skip?: number }) => {
      const { where, include, orderBy, take, skip } = args || {};
      
      let query = 'SELECT * FROM user';
      const values: any[] = [];
      
      if (where && Object.keys(where).length > 0) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      if (orderBy) {
        const orderKey = toSnakeCase(Object.keys(orderBy)[0]);
        const orderDir = Object.values(orderBy)[0];
        query += ` ORDER BY ${orderKey} ${orderDir}`;
      }
      
      if (take) query += ` LIMIT ${take}`;
      if (skip) query += ` OFFSET ${skip}`;
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    },
    
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      // Add ID if not provided
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO user (${keys.join(', ')}) VALUES (${placeholders})`;
      const [result] = await pool.execute(query, values);
      
      return db.user.findUnique({ where: { id: data.id } });
    },
    
    update: async (args: { where: any; data: any }) => {
      const { where, data } = args;
      let snakeData = toSnakeCaseObj(data);
      // Convert Date objects to MySQL format
      snakeData = convertToMySQLValues(snakeData);
      const updates = Object.keys(snakeData).map(k => `${k} = ?`).join(', ');
      const values = [...Object.values(snakeData), ...Object.values(where)];
      
      const whereKeys = Object.keys(where);
      const conditions = whereKeys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      
      const query = `UPDATE user SET ${updates} WHERE ${conditions}`;
      await pool.execute(query, values);
      
      return db.user.findUnique({ where });
    },
    
    delete: async (args: { where: any }) => {
      const { where } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      const query = `DELETE FROM user WHERE ${conditions}`;
      await pool.execute(query, values);
      return { id: where.id };
    },
    
    count: async (args?: { where?: any }) => {
      const { where } = args || {};
      let query = 'SELECT COUNT(*) as count FROM user';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[])[0].count;
    }
  },
  
  // Skill operations
  skill: {
    findMany: async (args?: { where?: any; orderBy?: any }) => {
      const { where, orderBy } = args || {};
      
      let query = 'SELECT * FROM skill';
      const values: any[] = [];
      
      if (where && Object.keys(where).length > 0) {
        const conditions: string[] = [];
        for (const key in where) {
          if (key === 'name' && where.name?.contains) {
            conditions.push(`name LIKE ?`);
            values.push(`%${where.name.contains}%`);
          } else {
            conditions.push(`${toSnakeCase(key)} = ?`);
            values.push(where[key]);
          }
        }
        if (conditions.length > 0) {
          query += ` WHERE ${conditions.join(' AND ')}`;
        }
      }
      
      if (orderBy) {
        const orderKey = toSnakeCase(Object.keys(orderBy)[0]);
        const orderDir = Object.values(orderBy)[0];
        query += ` ORDER BY ${orderKey} ${orderDir}`;
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    },
    
    findUnique: async (args: { where: any }) => {
      const { where } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      const query = `SELECT * FROM skill WHERE ${conditions} LIMIT 1`;
      const [rows] = await pool.execute(query, values);
      const row = (rows as RowDataPacket[])[0];
      return row ? toCamelCase(row) : null;
    },
    
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO skill (${keys.join(', ')}) VALUES (${placeholders})`;
      const [result] = await pool.execute(query, values);
      
      return db.skill.findUnique({ where: { id: data.id } });
    },
    
    groupBy: async (args: { by: string[]; _count?: any; orderBy?: any }) => {
      const { by, orderBy } = args;
      const groupByCol = toSnakeCase(by[0]);
      
      let query = `SELECT ${groupByCol}, COUNT(*) as id FROM skill GROUP BY ${groupByCol}`;
      
      if (orderBy) {
        const orderKey = toSnakeCase(Object.keys(orderBy)[0]);
        const orderDir = Object.values(orderBy)[0];
        query += ` ORDER BY ${orderKey} ${orderDir}`;
      }
      
      const [rows] = await pool.execute(query);
      return (rows as RowDataPacket[]).map((row: any) => ({
        category: row[groupByCol],
        _count: { id: row.id }
      }));
    },
    
    delete: async (args: { where: any }) => {
      const { where } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      const query = `DELETE FROM skill WHERE ${conditions}`;
      await pool.execute(query, values);
      return { id: where.id };
    }
  },
  
  // TeachSkill operations
  teachSkill: {
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO teachskill (${keys.join(', ')}) VALUES (${placeholders})`;
      const [result] = await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM teachskill WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    count: async (args?: { where?: any }) => {
      const { where } = args || {};
      let query = 'SELECT COUNT(*) as count FROM teachskill';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[])[0].count;
    },
    
    deleteMany: async (args?: { where?: any }) => {
      const { where } = args || {};
      let query = 'DELETE FROM teachskill';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [result] = await pool.execute(query, values);
      return { count: (result as ResultSetHeader).affectedRows };
    }
  },
  
  // LearnSkill operations
  learnSkill: {
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO learnskill (${keys.join(', ')}) VALUES (${placeholders})`;
      const [result] = await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM learnskill WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    count: async (args?: { where?: any }) => {
      const { where } = args || {};
      let query = 'SELECT COUNT(*) as count FROM learnskill';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[])[0].count;
    },
    
    deleteMany: async (args?: { where?: any }) => {
      const { where } = args || {};
      let query = 'DELETE FROM learnskill';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [result] = await pool.execute(query, values);
      return { count: (result as ResultSetHeader).affectedRows };
    }
  },
  
  // Session operations
  session: {
    findMany: async (args?: { where?: any; include?: any; orderBy?: any }) => {
      const { where, orderBy } = args || {};
      
      let query = 'SELECT * FROM session';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      if (orderBy) {
        const orderKey = toSnakeCase(Object.keys(orderBy)[0]);
        const orderDir = Object.values(orderBy)[0];
        query += ` ORDER BY ${orderKey} ${orderDir}`;
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    },
    
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO session (${keys.join(', ')}) VALUES (${placeholders})`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM session WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    update: async (args: { where: any; data: any }) => {
      const { where, data } = args;
      const snakeData = toSnakeCaseObj(data);
      const updates = Object.keys(snakeData).map(k => `${k} = ?`).join(', ');
      const values = [...Object.values(snakeData), ...Object.values(where)];
      
      const whereKeys = Object.keys(where);
      const conditions = whereKeys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      
      const query = `UPDATE session SET ${updates} WHERE ${conditions}`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM session WHERE id = ?', [where.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    delete: async (args: { where: any }) => {
      const { where } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      const query = `DELETE FROM session WHERE ${conditions}`;
      await pool.execute(query, values);
      return { id: where.id };
    }
  },
  
  // Match operations
  match: {
    findMany: async (args?: { where?: any }) => {
      const { where } = args || {};
      
      let query = 'SELECT * FROM `match`';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    },
    
    create: async (args: { data: any }) => {
      const data = toSnakeCaseObj(args.data);
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO \`match\` (${keys.join(', ')}) VALUES (${placeholders})`;
      const [result] = await pool.execute(query, values);
      const insertId = (result as ResultSetHeader).insertId;
      
      const [rows] = await pool.execute('SELECT * FROM `match` WHERE id = ?', [insertId]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    findFirst: async (args: { where?: any }) => {
      const { where } = args;
      
      let query = 'SELECT * FROM `match`';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      query += ' LIMIT 1';
      const [rows] = await pool.execute(query, values);
      const row = (rows as RowDataPacket[])[0];
      return row ? toCamelCase(row) : null;
    }
  },
  
  // Conversation operations
  conversation: {
    findMany: async (args?: { where?: any; include?: any; orderBy?: any }) => {
      const { where, orderBy } = args || {};
      
      let query = 'SELECT * FROM conversation';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      if (orderBy) {
        const orderKey = toSnakeCase(Object.keys(orderBy)[0]);
        const orderDir = Object.values(orderBy)[0];
        query += ` ORDER BY ${orderKey} ${orderDir}`;
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    },
    
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO conversation (${keys.join(', ')}) VALUES (${placeholders})`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM conversation WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    findUnique: async (args: { where: any }) => {
      const { where } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      const query = `SELECT * FROM conversation WHERE ${conditions} LIMIT 1`;
      const [rows] = await pool.execute(query, values);
      const row = (rows as RowDataPacket[])[0];
      return row ? toCamelCase(row) : null;
    },
    
    update: async (args: { where: any; data: any }) => {
      const { where, data } = args;
      const snakeData = toSnakeCaseObj(data);
      const updates = Object.keys(snakeData).map(k => `${k} = ?`).join(', ');
      const values = [...Object.values(snakeData), ...Object.values(where)];
      
      const whereKeys = Object.keys(where);
      const conditions = whereKeys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      
      const query = `UPDATE conversation SET ${updates} WHERE ${conditions}`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM conversation WHERE id = ?', [where.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    }
  },
  
  // Message operations
  message: {
    findMany: async (args?: { where?: any; orderBy?: any; take?: number }) => {
      const { where, orderBy, take } = args || {};
      
      let query = 'SELECT * FROM message';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      if (orderBy) {
        const orderKey = toSnakeCase(Object.keys(orderBy)[0]);
        const orderDir = Object.values(orderBy)[0];
        query += ` ORDER BY ${orderKey} ${orderDir}`;
      }
      
      if (take) query += ` LIMIT ${take}`;
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    },
    
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO message (${keys.join(', ')}) VALUES (${placeholders})`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM message WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    updateMany: async (args: { where?: any; data: any }) => {
      const { where, data } = args;
      const snakeData = toSnakeCaseObj(data);
      const updates = Object.keys(snakeData).map(k => `${k} = ?`).join(', ');
      const values: any[] = [...Object.values(snakeData)];
      
      let query = `UPDATE message SET ${updates}`;
      if (where) {
        const conditions = Object.keys(where).map(k => {
          if (k.includes('.')) {
            // Handle nested conditions like 'senderId: { not: userId }'
            const [table, field] = k.split('.');
            return `${k} != ?`;
          }
          return `${toSnakeCase(k)} = ?`;
        });
        query += ` WHERE ${conditions.join(' AND ')}`;
        values.push(...Object.values(where));
      }
      
      const [result] = await pool.execute(query, values);
      return { count: (result as ResultSetHeader).affectedRows };
    }
  },
  
  // RefreshToken operations
  refreshToken: {
    findUnique: async (args: { where: any; include?: any }) => {
      const { where, include } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      let query = `SELECT * FROM refreshtoken WHERE ${conditions} LIMIT 1`;
      const [rows] = await pool.execute(query, values);
      const row = (rows as RowDataPacket[])[0];
      if (!row) return null;
      
      let token = toCamelCase(row);
      
      // Include related data
      if (include && include.user) {
        const [userRows] = await pool.execute('SELECT * FROM user WHERE id = ?', [token.userId]);
        const userRow = (userRows as RowDataPacket[])[0];
        if (userRow) {
          token.user = toCamelCase(userRow);
        }
      }
      
      return token;
    },
    
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      // Convert Date objects to MySQL format
      data = convertToMySQLValues(data);
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO refreshtoken (${keys.join(', ')}) VALUES (${placeholders})`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM refreshtoken WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    findFirst: async (args: { where?: any }) => {
      const { where } = args;
      
      let query = 'SELECT * FROM refreshtoken';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      query += ' LIMIT 1';
      const [rows] = await pool.execute(query, values);
      const row = (rows as RowDataPacket[])[0];
      return row ? toCamelCase(row) : null;
    },
    
    deleteMany: async (args?: { where?: any }) => {
      const { where } = args || {};
      let query = 'DELETE FROM refreshtoken';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [result] = await pool.execute(query, values);
      return { count: (result as ResultSetHeader).affectedRows };
    },
    
    delete: async (args: { where: any }) => {
      const { where } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      const query = `DELETE FROM refreshtoken WHERE ${conditions}`;
      await pool.execute(query, values);
      return { id: where.id };
    }
  },
  
  // Reward operations
  reward: {
    findMany: async (args?: { where?: any }) => {
      const { where } = args || {};
      
      let query = 'SELECT * FROM reward';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    },
    
    findUnique: async (args: { where: any }) => {
      const { where } = args;
      const keys = Object.keys(where);
      const conditions = keys.map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
      const values = Object.values(where);
      
      const query = `SELECT * FROM reward WHERE ${conditions} LIMIT 1`;
      const [rows] = await pool.execute(query, values);
      const row = (rows as RowDataPacket[])[0];
      return row ? toCamelCase(row) : null;
    },
    
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO reward (${keys.join(', ')}) VALUES (${placeholders})`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM reward WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    }
  },
  
  // RewardClaim operations
  rewardClaim: {
    create: async (args: { data: any }) => {
      let data = toSnakeCaseObj(args.data);
      if (!data.id) {
        data.id = generateId();
      }
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      
      const query = `INSERT INTO rewardclaim (${keys.join(', ')}) VALUES (${placeholders})`;
      await pool.execute(query, values);
      
      const [rows] = await pool.execute('SELECT * FROM rewardclaim WHERE id = ?', [data.id]);
      return toCamelCase((rows as RowDataPacket[])[0]);
    },
    
    findMany: async (args?: { where?: any }) => {
      const { where } = args || {};
      
      let query = 'SELECT * FROM rewardclaim';
      const values: any[] = [];
      
      if (where) {
        const conditions = Object.keys(where).map(k => `${toSnakeCase(k)} = ?`).join(' AND ');
        query += ` WHERE ${conditions}`;
        values.push(...Object.values(where));
      }
      
      const [rows] = await pool.execute(query, values);
      return (rows as RowDataPacket[]).map(toCamelCase);
    }
  }
};

// Also export raw pool for custom queries
export { pool };
