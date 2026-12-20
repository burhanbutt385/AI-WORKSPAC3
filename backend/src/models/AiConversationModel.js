import { BaseModel } from './BaseModel.js';
import { AppError } from '../utils/AppError.js';

class AiConversationModelClass extends BaseModel {
  constructor() {
    super('ai_conversations');
  }

  async listUserConversations(userId, companyId, { projectId, page, limit, from, to }) {
    return this.findPaginated({
      companyId,
      select: '*, project:projects(id, name)',
      filters: {
        user_id: userId,
        project_id: projectId,
      },
      orderBy: 'updated_at',
      ascending: false,
      page,
      limit,
      from,
      to,
    });
  }

  async getConversationWithMessages(conversationId, userId, companyId) {
    const conversation = await this.findByIdOrThrow(conversationId, { companyId });
    if (conversation.user_id !== userId) {
      throw new AppError('You do not have access to this AI conversation', 403, 'FORBIDDEN');
    }

    const { data: messages, error } = await this.db
      .from('ai_messages')
      .select('*')
      .eq('company_id', companyId)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) this.handleDbError(error, 'Failed to fetch AI messages');
    return { ...conversation, messages: messages || [] };
  }

  async addMessage({ companyId, conversationId, role, content, toolCalls = null, metadata = {} }) {
    const { data, error } = await this.db
      .from('ai_messages')
      .insert({
        company_id: companyId,
        conversation_id: conversationId,
        role,
        content,
        tool_calls: toolCalls,
        metadata,
      })
      .select('*')
      .single();

    if (error) this.handleDbError(error, 'Failed to store AI message');

    await this.db
      .from(this.tableName)
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return data;
  }

  async clearMessages(conversationId, userId, companyId) {
    const conversation = await this.findByIdOrThrow(conversationId, { companyId });
    if (conversation.user_id !== userId) {
      throw new AppError('You do not have access to this AI conversation', 403, 'FORBIDDEN');
    }

    const { error } = await this.db
      .from('ai_messages')
      .delete()
      .eq('company_id', companyId)
      .eq('conversation_id', conversationId);

    if (error) this.handleDbError(error, 'Failed to clear AI messages');
    return { cleared: true };
  }
}

export const AiConversationModel = new AiConversationModelClass();
