import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { Message } from '../types';

interface MessageStatusIconProps {
  status: Message['status'];
}

export const MessageStatusIcon: React.FC<MessageStatusIconProps> = ({ status }) => {
  switch (status) {
    case 'sent':
      return <Check className="w-4 h-4" />;
    case 'delivered':
      return <CheckCheck className="w-4 h-4" />;
    case 'read':
      return <CheckCheck className="w-4 h-4 text-blue-400" />;
    default:
      return null;
  }
};