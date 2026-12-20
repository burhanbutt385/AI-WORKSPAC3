import { BaseModel } from './BaseModel.js';

class CompanyModelClass extends BaseModel {
  constructor() {
    super('companies');
  }

  async getById(companyId) {
    return this.findByIdOrThrow(companyId);
  }

  async updateSettings(companyId, payload) {
    return this.updateById(companyId, payload);
  }
}

export const CompanyModel = new CompanyModelClass();
