export interface Message {
  _id: string;
  meta_msg_id: string;
  wa_id: string;
  from: string;
  to: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'document';
  direction: 'inbound' | 'outbound';
}

export interface Contact {
  wa_id: string;
  name: string;
  profile_picture?: string;
  last_message?: Message;
  unread_count?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}