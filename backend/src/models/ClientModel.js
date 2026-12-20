import { BaseModel } from './BaseModel.js';

class ClientModelClass extends BaseModel {
  constructor() {
    super('clients');
  }

  async listClients(companyId, { status, search, page, limit, from, to }) {
    return this.findPaginated({
      companyId,
      select: '*, user:profiles!clients_user_id_fkey(id, full_name, email, status)',
      filters: { status },
      search,
      searchColumns: ['client_name', 'company_name', 'email'],
      page,
      limit,
      from,
      to,
    });
  }

  async findByUserId(userId, companyId) {
    const { data, error } = await this.db
      .from(this.tableName)
      .select('*')
      .eq('user_id', userId)
      .eq('company_id', companyId)
      .maybeSingle();

    if (error) this.handleDbError(error, 'Failed to fetch client profile');
    return data || null;
  }
}

export const ClientModel = new ClientModelClass();
