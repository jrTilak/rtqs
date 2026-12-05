export const MailQueueName = {
  Regular: 'mail-regular',
  HighPriority: 'mail-high-priority',
} as const;

export type MailQueueName = (typeof MailQueueName)[keyof typeof MailQueueName];
