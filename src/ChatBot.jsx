import React, { useState, useRef, useEffect } from 'react';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your inventory assistant. How can I help you today?", sender: 'bot' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg = { id: Date.now(), text: inputValue, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    // Simulate bot response
    setTimeout(() => {
      let botResponse = "I'm a simple bot. I don't know much yet!";
      const lowerInput = userMsg.text.toLowerCase();
      
      if (lowerInput.includes('hello') || lowerInput.includes('hi')) {
        botResponse = "Hi there! Need help with your inventory?";
      } else if (lowerInput.includes('add')) {
        botResponse = "To add an item, click the 'Add Item' button in the top header.";
      } else if (lowerInput.includes('delete') || lowerInput.includes('remove')) {
        botResponse = "You can delete items from the 'My Items' view by clicking the trash icon.";
      } else if (lowerInput.includes('search')) {
        botResponse = "Use the search bar at the top to find items by name or location.";
      } else if (lowerInput.includes('dashboard')) {
        botResponse = "The dashboard gives you a quick overview of your total items, value, and low stock items.";
      } else if (lowerInput.includes('setting')) {
        botResponse = "You can update your profile name, age, app theme, and primary color in the Settings view.";
      }

      setMessages(prev => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
    }, 1000);
  };

  return (
    <div className={`chatbot-wrapper ${isOpen ? 'open' : ''}`}>
      {!isOpen && (
        <button className="chatbot-toggle" onClick={() => setIsOpen(true)}>
          <i className="fa-solid fa-message"></i>
        </button>
      )}
      
      {isOpen && (
        <div className="chatbot-window glass">
          <div className="chatbot-header">
            <h3><i className="fa-solid fa-robot"></i> Assistant</h3>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
              <i className="fa-solid fa-times"></i>
            </button>
          </div>
          
          <div className="chatbot-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`chat-message ${msg.sender}`}>
                <div className="message-content">{msg.text}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <form className="chatbot-input" onSubmit={handleSend}>
            <input 
              type="text" 
              placeholder="Type a message..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit" disabled={!inputValue.trim()}>
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
