import { Message, Contact, ApiResponse } from '../types';

const API_BASE = '/api'; // In production, this would be your backend URL

// Mock data for development
const mockMessages: Message[] = [
  {
    _id: '1',
    meta_msg_id: 'msg_001',
    wa_id: '1234567890',
    from: '1234567890',
    to: 'business',
    text: 'Hello! I need help with my order.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    status: 'read',
    type: 'text',
    direction: 'inbound'
  },
  {
    _id: '2',
    meta_msg_id: 'msg_002',
    wa_id: '1234567890',
    from: 'business',
    to: '1234567890',
    text: 'Hi there! I\'d be happy to help you with your order. Can you please provide your order number?',
    timestamp: new Date(Date.now() - 3300000).toISOString(),
    status: 'read',
    type: 'text',
    direction: 'outbound'
  },
  {
    _id: '3',
    meta_msg_id: 'msg_003',
    wa_id: '1234567890',
    from: '1234567890',
    to: 'business',
    text: 'Sure! My order number is #12345',
    timestamp: new Date(Date.now() - 3000000).toISOString(),
    status: 'read',
    type: 'text',
    direction: 'inbound'
  },
  {
    _id: '4',
    meta_msg_id: 'msg_004',
    wa_id: '9876543210',
    from: '9876543210',
    to: 'business',
    text: 'Is this still available?',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    status: 'delivered',
    type: 'text',
    direction: 'inbound'
  },
  {
    _id: '5',
    meta_msg_id: 'msg_005',
    wa_id: '9876543210',
    from: 'business',
    to: '9876543210',
    text: 'Yes, it\'s still available! Would you like to place an order?',
    timestamp: new Date(Date.now() - 1200000).toISOString(),
    status: 'sent',
    type: 'text',
    direction: 'outbound'
  },
  {
    _id: '6',
    meta_msg_id: 'msg_006',
    wa_id: '5555444333',
    from: '5555444333',
    to: 'business',
    text: 'Thank you for the quick delivery!',
    timestamp: new Date(Date.now() - 300000).toISOString(),
    status: 'read',
    type: 'text',
    direction: 'inbound'
  }
];

const mockContacts: Contact[] = [
  {
    wa_id: '1234567890',
    name: 'John Doe',
    profile_picture: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&dpr=1',
    unread_count: 0
  },
  {
    wa_id: '9876543210',
    name: 'Jane Smith',
    profile_picture: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&dpr=1',
    unread_count: 1
  },
  {
    wa_id: '5555444333',
    name: 'Mike Johnson',
    profile_picture: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&dpr=1',
    unread_count: 0
  }
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  async getAllMessages(): Promise<ApiResponse<Message[]>> {
    await delay(500);
    const contactsWithLastMessage = mockContacts.map(contact => {
      const userMessages = mockMessages.filter(msg => msg.wa_id === contact.wa_id);
      const lastMessage = userMessages.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )[0];
      return { ...contact, last_message: lastMessage };
    });
    
    return {
      success: true,
      data: mockMessages
    };
  },

  async getMessagesByWaId(wa_id: string): Promise<ApiResponse<Message[]>> {
    await delay(300);
    const messages = mockMessages.filter(msg => msg.wa_id === wa_id);
    return {
      success: true,
      data: messages
    };
  },

  async getContacts(): Promise<ApiResponse<Contact[]>> {
    await delay(400);
    const contactsWithLastMessage = mockContacts.map(contact => {
      const userMessages = mockMessages.filter(msg => msg.wa_id === contact.wa_id);
      const lastMessage = userMessages.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )[0];
      return { ...contact, last_message: lastMessage };
    });
    
    return {
      success: true,
      data: contactsWithLastMessage
    };
  },

  async sendMessage(wa_id: string, text: string): Promise<ApiResponse<Message>> {
    await delay(800);
    const newMessage: Message = {
      _id: Date.now().toString(),
      meta_msg_id: `msg_${Date.now()}`,
      wa_id,
      from: 'business',
      to: wa_id,
      text,
      timestamp: new Date().toISOString(),
      status: 'sent',
      type: 'text',
      direction: 'outbound'
    };
    
    mockMessages.push(newMessage);
    
    return {
      success: true,
      data: newMessage
    };
  },

  async updateMessageStatus(messageId: string, status: Message['status']): Promise<ApiResponse<Message>> {
    await delay(200);
    const message = mockMessages.find(msg => msg._id === messageId || msg.meta_msg_id === messageId);
    if (message) {
      message.status = status;
    }
    
    return {
      success: true,
      data: message!
    };
  }
};