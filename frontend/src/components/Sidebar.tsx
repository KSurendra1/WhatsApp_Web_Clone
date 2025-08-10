import React from 'react';
import { Contact } from '../types';
import { formatMessageTime } from '../utils/formatters';

interface SidebarProps {
  contacts: Contact[];
  selectedContact: Contact | null;
  onContactSelect: (contact: Contact) => void;
  loading: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  contacts,
  selectedContact,
  onContactSelect,
  loading
}) => {
  if (loading) {
    return (
      <div className="w-full lg:w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Chats</h2>
        </div>
        <div className="flex-1 p-4">
          <div className="animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3 p-3 mb-2">
                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-800">Chats</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {contacts.map((contact) => (
          <div
            key={contact.wa_id}
            onClick={() => onContactSelect(contact)}
            className={`flex items-center p-4 cursor-pointer border-b border-gray-100 hover:bg-gray-50 transition-colors ${
              selectedContact?.wa_id === contact.wa_id ? 'bg-green-50 border-l-4 border-l-green-500' : ''
            }`}
          >
            <div className="relative">
              <img
                src={contact.profile_picture || `https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&dpr=1`}
                alt={contact.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              {contact.unread_count && contact.unread_count > 0 && (
                <div className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {contact.unread_count}
                </div>
              )}
            </div>
            
            <div className="ml-3 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 truncate">{contact.name}</h3>
                {contact.last_message && (
                  <span className="text-xs text-gray-500">
                    {formatMessageTime(contact.last_message.timestamp)}
                  </span>
                )}
              </div>
              {contact.last_message && (
                <p className="text-sm text-gray-600 truncate mt-1">
                  {contact.last_message.direction === 'outbound' ? 'You: ' : ''}
                  {contact.last_message.text}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};