import React from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { MessageInput } from './components/MessageInput';
import { useChat } from './hooks/useChat';

function App() {
  const {
    contacts,
    selectedContact,
    messages,
    loading,
    selectContact,
    sendMessage
  } = useChat();

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="hidden lg:flex">
        <Sidebar
          contacts={contacts}
          selectedContact={selectedContact}
          onContactSelect={selectContact}
          loading={loading.contacts}
        />
      </div>

      {/* Mobile Sidebar */}
      <div className="lg:hidden w-full">
        {!selectedContact ? (
          <Sidebar
            contacts={contacts}
            selectedContact={selectedContact}
            onContactSelect={selectContact}
            loading={loading.contacts}
          />
        ) : (
          <div className="flex flex-col h-full">
            {/* Mobile Back Button */}
            <div className="lg:hidden p-2 bg-gray-50 border-b">
              <button
                onClick={() => selectContact(null as any)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            </div>
            
            <ChatWindow
              contact={selectedContact}
              messages={messages}
              loading={loading.messages}
            />
            
            <MessageInput
              onSendMessage={sendMessage}
              loading={loading.sending}
              disabled={!selectedContact}
            />
          </div>
        )}
      </div>

      {/* Desktop Chat Area */}
      <div className="hidden lg:flex flex-1 flex-col">
        <ChatWindow
          contact={selectedContact}
          messages={messages}
          loading={loading.messages}
        />
        
        <MessageInput
          onSendMessage={sendMessage}
          loading={loading.sending}
          disabled={!selectedContact}
        />
      </div>
    </div>
  );
}

export default App;