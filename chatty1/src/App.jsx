import './App.css';
import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { nanoid } from 'nanoid';

const SOCKET_SERVER_URL = 'http://localhost:3000';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [username, setUsername] = useState('');
  const socketRef = useRef();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Prompt for username once
    let storedName = localStorage.getItem('chatty-username');
    if (!storedName) {
      storedName = prompt('Enter your username:') || `User-${nanoid(5)}`;
      localStorage.setItem('chatty-username', storedName);
    }
    setUsername(storedName);
  }, []);

  useEffect(() => {
    socketRef.current = io(SOCKET_SERVER_URL);

    socketRef.current.on('message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socketRef.current.disconnect();
    };
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() === '') return;
    const newMessage = {
      text: input,
      id: nanoid(),
      username,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, newMessage]);
    socketRef.current.emit('message', newMessage);
    setInput('');
  };

  return (
    <div className="chat-container">
      <h1>Chatty</h1>
      <div className="chat-box">
        <ul className="messages-list">
          {messages.map((msg) => (
            <li key={msg.id} className={msg.username === username ? 'own-message' : ''}>
              <span className="msg-meta">
                <strong>{msg.username}</strong> <em>{msg.timestamp}</em>
              </span>
              <div className="msg-text">{msg.text}</div>
            </li>
          ))}
          <div ref={messagesEndRef} />
        </ul>
      </div>
      <form onSubmit={handleSubmit} className="chat-form">
        <input
          type='text'
          value={input}
          placeholder='Enter your message'
          onChange={(e) => setInput(e.target.value)}
          autoFocus
        />
        <button type='submit'>Send</button>
      </form>
    </div>
  );
}

export default App;
