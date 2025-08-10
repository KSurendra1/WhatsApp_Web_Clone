import { useState, useEffect, useCallback } from 'react';
import { Message, Contact } from '../types';
import { api } from '../services/api';

export const useChat = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState({
    contacts: true,
    messages: false,
    sending: false
  });

  // Load contacts
  useEffect(() => {
    const loadContacts = async () => {
      try {
        const response = await api.getContacts();
        if (response.success) {
          setContacts(response.data);
        }
      } catch (error) {
        console.error('Failed to load contacts:', error);
      } finally {
        setLoading(prev => ({ ...prev, contacts: false }));
      }
    };

    loadContacts();
  }, []);

  // Load messages for selected contact
  const loadMessages = useCallback(async (wa_id: string) => {
    setLoading(prev => ({ ...prev, messages: true }));
    try {
      const response = await api.getMessagesByWaId(wa_id);
      if (response.success) {
        setMessages(response.data);
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(prev => ({ ...prev, messages: false }));
    }
  }, []);

  // Select contact and load their messages
  const selectContact = useCallback((contact: Contact) => {
    setSelectedContact(contact);
    loadMessages(contact.wa_id);
  }, [loadMessages]);

  // Send message
  const sendMessage = useCallback(async (text: string) => {
    if (!selectedContact) return;

    setLoading(prev => ({ ...prev, sending: true }));
    try {
      const response = await api.sendMessage(selectedContact.wa_id, text);
      if (response.success) {
        setMessages(prev => [...prev, response.data]);
        
        // Update contact's last message
        setContacts(prev => prev.map(contact => 
          contact.wa_id === selectedContact.wa_id 
            ? { ...contact, last_message: response.data }
            : contact
        ));

        // Simulate status updates
        setTimeout(async () => {
          await api.updateMessageStatus(response.data._id, 'delivered');
          setMessages(prev => prev.map(msg => 
            msg._id === response.data._id 
              ? { ...msg, status: 'delivered' }
              : msg
          ));
        }, 2000);

        setTimeout(async () => {
          await api.updateMessageStatus(response.data._id, 'read');
          setMessages(prev => prev.map(msg => 
            msg._id === response.data._id 
              ? { ...msg, status: 'read' }
              : msg
          ));
        }, 5000);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setLoading(prev => ({ ...prev, sending: false }));
    }
  }, [selectedContact]);

  return {
    contacts,
    selectedContact,
    messages,
    loading,
    selectContact,
    sendMessage
  };
};