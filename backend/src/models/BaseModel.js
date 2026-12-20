import { getSupabaseAdmin } from '../config/supabase.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta } from '../utils/pagination.js';

/**
 * Shared Supabase PostgreSQL query helper enforcing company-level isolation and consistent error mapping.
 */
export class BaseModel {
  constructor(tableName) {
    this.tableName = tableName;
  }

  get db() {
    return getSupabaseAdmin();
  }

  handleDbError(error, contextMessage = 'Database operation failed') {
    if (!error) return;
    if (error.code === '23505') {
      throw new AppError(`${contextMessage}: duplicate record`, 409, 'DUPLICATE_RECORD', error.details);
    }
    if (error.code === '23503') {
      throw new AppError(`${contextMessage}: invalid reference`, 400, 'INVALID_REFERENCE', error.details);
    }
    if (error.code === '23514') {
      throw new AppError(`${contextMessage}: constraint violation`, 400, 'CONSTRAINT_VIOLATION', error.details);
    }
    throw new AppError(`${contextMessage}: ${error.message}`, 500, 'DATABASE_ERROR');
  }

  async findById(id, { companyId = null, select = '*' } = {}) {
    let query = this.db.from(this.tableName).select(select).eq('id', id);
    if (companyId) {
      query = query.eq('company_id', companyId);
    }
    const { data, error } = await query.maybeSingle();
    if (error) this.handleDbError(error, `Failed to fetch ${this.tableName}`);
    return data || null;
  }

  async findByIdOrThrow(id, options = {}) {
    const record = await this.findById(id, options);
    if (!record) {
      throw new AppError(`${this.tableName} record not found`, 404, 'NOT_FOUND');
    }
    return record;
  }

  async findPaginated({
    companyId = null,
    select = '*',
    filters = {},
    search = null,
    searchColumns = [],
    orderBy = 'created_at',
    ascending = false,
    page = 1,
    limit = 20,
    from = 0,
    to = 19,
  } = {}) {
    let query = this.db.from(this.tableName).select(select, { count: 'exact' });

    if (companyId) {
      query = query.eq('company_id', companyId);
    }

    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null && value !== '') {
        query = query.eq(key, value);
      }
    }

    if (search && searchColumns.length > 0) {
      const escaped = search.replace(/[%_,()]/g, ' ').trim();
      if (escaped) {
        const orClause = searchColumns.map((col) => `${col}.ilike.%${escaped}%`).join(',');
        query = query.or(orClause);
      }
    }

    query = query.order(orderBy, { ascending }).range(from, to);

    const { data, count, error } = await query;
    if (error) this.handleDbError(error, `Failed to list ${this.tableName}`);

    return {
      items: data || [],
      meta: buildPaginationMeta(page, limit, count || 0),
    };
  }

  async create(payload, select = '*') {
    const { data, error } = await this.db
      .from(this.tableName)
      .insert(payload)
      .select(select)
      .single();

    if (error) this.handleDbError(error, `Failed to create ${this.tableName}`);
    return data;
  }

  async updateById(id, payload, { companyId = null, select = '*' } = {}) {
    let query = this.db.from(this.tableName).update(payload).eq('id', id);
    if (companyId) {
      query = query.eq('company_id', companyId);
    }
    const { data, error } = await query.select(select).maybeSingle();
    if (error) this.handleDbError(error, `Failed to update ${this.tableName}`);
    if (!data) {
      throw new AppError(`${this.tableName} record not found`, 404, 'NOT_FOUND');
    }
    return data;
  }

  async deleteById(id, { companyId = null } = {}) {
    let query = this.db.from(this.tableName).delete().eq('id', id);
    if (companyId) {
      query = query.eq('company_id', companyId);
    }
    const { data, error } = await query.select('id').maybeSingle();
    if (error) this.handleDbError(error, `Failed to delete ${this.tableName}`);
    if (!data) {
      throw new AppError(`${this.tableName} record not found`, 404, 'NOT_FOUND');
    }
    return data;
  }
}
