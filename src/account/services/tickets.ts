import type { TicketPriority, TicketTopic } from '@/admin/types';

export const DEFAULT_SENSITIVITY: TicketPriority = 'normal';

export function sensitivityForTopic(topics: TicketTopic[], topicId: string): { sensitivity: TicketPriority; warning?: string } {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) {
    return { sensitivity: DEFAULT_SENSITIVITY, warning: 'Topic configuration missing; default sensitivity applied.' };
  }
  return { sensitivity: topic.sensitivity };
}

export function activeTopics(topics: TicketTopic[]): TicketTopic[] {
  return topics.filter((t) => t.isActive);
}