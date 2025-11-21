(function() {
  'use strict';

  // ============================================
  // 🤖 CHATBOT WIDGET PRO - BY SWIFT RESPOND
  // ============================================

  const ChatbotWidget = {
    // Configuration par défaut
    config: {
      apiKey: null,
      apiUrl: 'https://kolozlyjrggdbhuivdkw.supabase.co/functions/v1/chat',
      position: 'bottom-right', // bottom-right, bottom-left
      themeColor: '#0066FF',
      textColor: '#FFFFFF',
      title: 'Assistant IA',
      subtitle: 'En ligne',
      welcomeMessage: 'Bonjour ! 👋 Comment puis-je vous aider aujourd\'hui ?',
      placeholder: 'Écrivez votre message...',
      logoUrl: null,
      showBranding: true,
      soundEnabled: true,
      darkMode: false,
      language: 'fr',
      autoOpen: false,
      autoOpenDelay: 3000,
      bubbleIcon: 'chat', // chat, message, support
      zIndex: 999999,
    },

    // État du widget
    state: {
      isOpen: false,
      isLoading: false,
      conversationId: null,
      messages: [],
      isTyping: false,
    },

    // Éléments DOM
    elements: {},

    // ============================================
    // INITIALISATION
    // ============================================
    init: function(options) {
      // Fusionner la config
      this.config = { ...this.config, ...options };

      if (!this.config.apiKey) {
        console.error('🤖 ChatbotWidget: API key is required');
        return;
      }

      // Charger la configuration depuis l'API
      this.loadConfig().then(() => {
        this.injectStyles();
        this.createWidget();
        this.bindEvents();
        this.loadConversation();

        // Auto-open si configuré
        if (this.config.autoOpen) {
          setTimeout(() => this.open(), this.config.autoOpenDelay);
        }

        console.log('🤖 ChatbotWidget initialized successfully');
      });
    },

    // ============================================
    // CHARGER LA CONFIG DEPUIS L'API
    // ============================================
    loadConfig: async function() {
      try {
        const response = await fetch(this.config.apiUrl.replace('/chat', '/config'), {
          method: 'GET',
          headers: {
            'x-api-key': this.config.apiKey,
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.themeColor) this.config.themeColor = data.themeColor;
          if (data.welcomeMessage) this.config.welcomeMessage = data.welcomeMessage;
          if (data.logoUrl) this.config.logoUrl = data.logoUrl;
          if (data.title) this.config.title = data.title;
        }
      } catch (error) {
        console.log('Using default config');
      }
    },

    // ============================================
    // INJECTION DES STYLES CSS
    // ============================================
    injectStyles: function() {
      const styles = `
        /* ============================================ */
        /* CHATBOT WIDGET PRO - STYLES                 */
        /* ============================================ */

        #cb-widget-container * {
          box-sizing: border-box;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
        }

        /* BUBBLE BUTTON */
        #cb-bubble {
          position: fixed;
          ${this.config.position.includes('right') ? 'right: 20px;' : 'left: 20px;'}
          bottom: 20px;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: ${this.config.themeColor};
          border: none;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
          z-index: ${this.config.zIndex};
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          animation: cb-pulse 2s infinite;
        }

        #cb-bubble:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 30px rgba(0, 0, 0, 0.35);
        }

        #cb-bubble.cb-open {
          transform: rotate(90deg);
          animation: none;
        }

        #cb-bubble svg {
          width: 28px;
          height: 28px;
          fill: ${this.config.textColor};
          transition: transform 0.3s ease;
        }

        @keyframes cb-pulse {
          0%, 100% { box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25); }
          50% { box-shadow: 0 4px 30px ${this.config.themeColor}66; }
        }

        /* NOTIFICATION BADGE */
        #cb-badge {
          position: absolute;
          top: -5px;
          right: -5px;
          width: 20px;
          height: 20px;
          background: #FF3B30;
          border-radius: 50%;
          color: white;
          font-size: 12px;
          font-weight: bold;
          display: none;
          align-items: center;
          justify-content: center;
          animation: cb-bounce 0.5s ease;
        }

        @keyframes cb-bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }

        /* CHAT WINDOW */
        #cb-window {
          position: fixed;
          ${this.config.position.includes('right') ? 'right: 20px;' : 'left: 20px;'}
          bottom: 90px;
          width: 380px;
          height: 550px;
          max-height: calc(100vh - 120px);
          background: ${this.config.darkMode ? '#1a1a1a' : '#ffffff'};
          border-radius: 16px;
          box-shadow: 0 10px 50px rgba(0, 0, 0, 0.2);
          z-index: ${this.config.zIndex - 1};
          display: flex;
          flex-direction: column;
          overflow: hidden;
          opacity: 0;
          transform: translateY(20px) scale(0.95);
          pointer-events: none;
          transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        #cb-window.cb-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: all;
        }

        /* HEADER */
        #cb-header {
          background: ${this.config.themeColor};
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        #cb-header-avatar {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        #cb-header-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        #cb-header-avatar svg {
          width: 25px;
          height: 25px;
          fill: ${this.config.textColor};
        }

        #cb-header-info {
          flex: 1;
        }

        #cb-header-title {
          color: ${this.config.textColor};
          font-size: 16px;
          font-weight: 600;
          margin: 0;
        }

        #cb-header-status {
          color: ${this.config.textColor}CC;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 2px;
        }

        #cb-status-dot {
          width: 8px;
          height: 8px;
          background: #4ADE80;
          border-radius: 50%;
          animation: cb-status-pulse 2s infinite;
        }

        @keyframes cb-status-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        #cb-close-btn {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s ease;
        }

        #cb-close-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        #cb-close-btn svg {
          width: 16px;
          height: 16px;
          fill: ${this.config.textColor};
        }

        /* MESSAGES CONTAINER */
        #cb-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          background: ${this.config.darkMode ? '#1a1a1a' : '#f8f9fa'};
        }

        #cb-messages::-webkit-scrollbar {
          width: 6px;
        }

        #cb-messages::-webkit-scrollbar-track {
          background: transparent;
        }

        #cb-messages::-webkit-scrollbar-thumb {
          background: ${this.config.darkMode ? '#444' : '#ddd'};
          border-radius: 3px;
        }

        /* MESSAGE BUBBLES */
        .cb-message {
          display: flex;
          gap: 10px;
          max-width: 85%;
          animation: cb-message-in 0.3s ease;
        }

        @keyframes cb-message-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .cb-message-user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .cb-message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: ${this.config.themeColor};
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .cb-message-avatar svg {
          width: 18px;
          height: 18px;
          fill: ${this.config.textColor};
        }

        .cb-message-user .cb-message-avatar {
          background: ${this.config.darkMode ? '#444' : '#e0e0e0'};
        }

        .cb-message-user .cb-message-avatar svg {
          fill: ${this.config.darkMode ? '#fff' : '#666'};
        }

        .cb-message-content {
          background: ${this.config.darkMode ? '#2d2d2d' : '#ffffff'};
          padding: 12px 16px;
          border-radius: 16px;
          border-top-left-radius: 4px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          color: ${this.config.darkMode ? '#fff' : '#333'};
          font-size: 14px;
          line-height: 1.5;
        }

        .cb-message-user .cb-message-content {
          background: ${this.config.themeColor};
          color: ${this.config.textColor};
          border-radius: 16px;
          border-top-right-radius: 4px;
          border-top-left-radius: 16px;
        }

        .cb-message-time {
          font-size: 11px;
          color: ${this.config.darkMode ? '#888' : '#999'};
          margin-top: 4px;
        }

        .cb-message-user .cb-message-time {
          text-align: right;
        }

        /* TYPING INDICATOR */
        #cb-typing {
          display: none;
          gap: 10px;
          max-width: 85%;
        }

        #cb-typing.cb-visible {
          display: flex;
        }

        .cb-typing-dots {
          display: flex;
          gap: 4px;
          padding: 16px;
          background: ${this.config.darkMode ? '#2d2d2d' : '#ffffff'};
          border-radius: 16px;
          border-top-left-radius: 4px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .cb-typing-dot {
          width: 8px;
          height: 8px;
          background: ${this.config.themeColor};
          border-radius: 50%;
          animation: cb-typing 1.4s infinite ease-in-out;
        }

        .cb-typing-dot:nth-child(1) { animation-delay: 0s; }
        .cb-typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .cb-typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes cb-typing {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.6; }
          30% { transform: translateY(-8px); opacity: 1; }
        }

        /* INPUT AREA */
        #cb-input-area {
          padding: 16px 20px;
          background: ${this.config.darkMode ? '#1a1a1a' : '#ffffff'};
          border-top: 1px solid ${this.config.darkMode ? '#333' : '#eee'};
          display: flex;
          gap: 12px;
          align-items: center;
        }

        #cb-input {
          flex: 1;
          border: 2px solid ${this.config.darkMode ? '#333' : '#e0e0e0'};
          border-radius: 24px;
          padding: 12px 18px;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s ease;
          background: ${this.config.darkMode ? '#2d2d2d' : '#fff'};
          color: ${this.config.darkMode ? '#fff' : '#333'};
        }

        #cb-input:focus {
          border-color: ${this.config.themeColor};
        }

        #cb-input::placeholder {
          color: ${this.config.darkMode ? '#666' : '#999'};
        }

        #cb-send-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: ${this.config.themeColor};
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        #cb-send-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 4px 15px ${this.config.themeColor}66;
        }

        #cb-send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        #cb-send-btn svg {
          width: 20px;
          height: 20px;
          fill: ${this.config.textColor};
        }

        /* BRANDING */
        #cb-branding {
          padding: 8px;
          text-align: center;
          font-size: 11px;
          color: ${this.config.darkMode ? '#666' : '#999'};
          background: ${this.config.darkMode ? '#1a1a1a' : '#fff'};
        }

        #cb-branding a {
          color: ${this.config.themeColor};
          text-decoration: none;
        }

        #cb-branding a:hover {
          text-decoration: underline;
        }

        /* WELCOME MESSAGE */
        .cb-welcome {
          text-align: center;
          padding: 20px;
        }

        .cb-welcome-emoji {
          font-size: 48px;
          margin-bottom: 12px;
        }

        .cb-welcome-text {
          color: ${this.config.darkMode ? '#ccc' : '#666'};
          font-size: 14px;
          line-height: 1.6;
        }

        /* MOBILE RESPONSIVE */
        @media (max-width: 480px) {
          #cb-window {
            width: calc(100% - 20px);
            height: calc(100% - 100px);
            max-height: none;
            ${this.config.position.includes('right') ? 'right: 10px;' : 'left: 10px;'}
            bottom: 80px;
            border-radius: 12px;
          }

          #cb-bubble {
            ${this.config.position.includes('right') ? 'right: 15px;' : 'left: 15px;'}
            bottom: 15px;
            width: 55px;
            height: 55px;
          }
        }

        /* QUICK REPLIES (BONUS) */
        .cb-quick-replies {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 10px 20px;
          background: ${this.config.darkMode ? '#1a1a1a' : '#f8f9fa'};
        }

        .cb-quick-reply {
          background: ${this.config.darkMode ? '#2d2d2d' : '#fff'};
          border: 1px solid ${this.config.themeColor};
          color: ${this.config.themeColor};
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .cb-quick-reply:hover {
          background: ${this.config.themeColor};
          color: ${this.config.textColor};
        }
      `;

      const styleSheet = document.createElement('style');
      styleSheet.id = 'cb-styles';
      styleSheet.textContent = styles;
      document.head.appendChild(styleSheet);
    },

    // ============================================
    // CRÉATION DU WIDGET
    // ============================================
    createWidget: function() {
      const container = document.createElement('div');
      container.id = 'cb-widget-container';

      container.innerHTML = `
        <!-- BUBBLE BUTTON -->
        <button id="cb-bubble" aria-label="Ouvrir le chat">
          <span id="cb-badge">1</span>
          ${this.getIcon('chat')}
        </button>

        <!-- CHAT WINDOW -->
        <div id="cb-window">
          <!-- HEADER -->
          <div id="cb-header">
            <div id="cb-header-avatar">
              ${this.config.logoUrl 
                ? `<img src="${this.config.logoUrl}" alt="Logo">` 
                : this.getIcon('bot')
              }
            </div>
            <div id="cb-header-info">
              <h3 id="cb-header-title">${this.config.title}</h3>
              <div id="cb-header-status">
                <span id="cb-status-dot"></span>
                <span>${this.config.subtitle}</span>
              </div>
            </div>
            <button id="cb-close-btn" aria-label="Fermer le chat">
              ${this.getIcon('close')}
            </button>
          </div>

          <!-- MESSAGES -->
          <div id="cb-messages">
            <!-- Welcome message -->
            <div class="cb-welcome">
              <div class="cb-welcome-emoji">👋</div>
              <p class="cb-welcome-text">${this.config.welcomeMessage}</p>
            </div>
          </div>

          <!-- TYPING INDICATOR -->
          <div id="cb-typing">
            <div class="cb-message-avatar">
              ${this.getIcon('bot')}
            </div>
            <div class="cb-typing-dots">
              <span class="cb-typing-dot"></span>
              <span class="cb-typing-dot"></span>
              <span class="cb-typing-dot"></span>
            </div>
          </div>

          <!-- INPUT AREA -->
          <div id="cb-input-area">
            <input 
              type="text" 
              id="cb-input" 
              placeholder="${this.config.placeholder}"
              autocomplete="off"
            >
            <button id="cb-send-btn" aria-label="Envoyer">
              ${this.getIcon('send')}
            </button>
          </div>

          <!-- BRANDING -->
          ${this.config.showBranding ? `
            <div id="cb-branding">
              Propulsé par <a href="https://swiftrespond.com" target="_blank">Swift Respond</a>
            </div>
          ` : ''}
        </div>
      `;

      document.body.appendChild(container);

      // Stocker les références
      this.elements = {
        container: container,
        bubble: document.getElementById('cb-bubble'),
        badge: document.getElementById('cb-badge'),
        window: document.getElementById('cb-window'),
        closeBtn: document.getElementById('cb-close-btn'),
        messages: document.getElementById('cb-messages'),
        typing: document.getElementById('cb-typing'),
        input: document.getElementById('cb-input'),
        sendBtn: document.getElementById('cb-send-btn'),
      };
    },

    // ============================================
    // ICÔNES SVG
    // ============================================
    getIcon: function(name) {
      const icons = {
        chat: `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/><path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/></svg>`,
        close: `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
        send: `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`,
        bot: `<svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 012 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 017 7h1a1 1 0 011 1v3a1 1 0 01-1 1h-1v1a2 2 0 01-2 2H5a2 2 0 01-2-2v-1H2a1 1 0 01-1-1v-3a1 1 0 011-1h1a7 7 0 017-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 012-2zM7.5 13A1.5 1.5 0 006 14.5 1.5 1.5 0 007.5 16 1.5 1.5 0 009 14.5 1.5 1.5 0 007.5 13zm9 0a1.5 1.5 0 00-1.5 1.5 1.5 1.5 0 001.5 1.5 1.5 1.5 0 001.5-1.5 1.5 1.5 0 00-1.5-1.5zM12 9a5 5 0 00-5 5v1h10v-1a5 5 0 00-5-5z"/></svg>`,
        user: `<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`,
      };
      return icons[name] || icons.chat;
    },

    // ============================================
    // ÉVÉNEMENTS
    // ============================================
    bindEvents: function() {
      // Toggle window
      this.elements.bubble.addEventListener('click', () => this.toggle());
      this.elements.closeBtn.addEventListener('click', () => this.close());

      // Send message
      this.elements.sendBtn.addEventListener('click', () => this.sendMessage());
      this.elements.input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });

      // Close on outside click
      document.addEventListener('click', (e) => {
        if (this.state.isOpen && 
            !this.elements.window.contains(e.target) && 
            !this.elements.bubble.contains(e.target)) {
          // Optionally close on outside click
          // this.close();
        }
      });

      // Close on escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.state.isOpen) {
          this.close();
        }
      });
    },

    // ============================================
    // OUVRIR / FERMER
    // ============================================
    toggle: function() {
      if (this.state.isOpen) {
        this.close();
      } else {
        this.open();
      }
    },

    open: function() {
      this.state.isOpen = true;
      this.elements.window.classList.add('cb-visible');
      this.elements.bubble.classList.add('cb-open');
      this.elements.badge.style.display = 'none';
      this.elements.input.focus();
      
      // Scroll to bottom
      this.scrollToBottom();
    },

    close: function() {
      this.state.isOpen = false;
      this.elements.window.classList.remove('cb-visible');
      this.elements.bubble.classList.remove('cb-open');
    },

    // ============================================
    // ENVOI DE MESSAGE
    // ============================================
    sendMessage: async function() {
      const message = this.elements.input.value.trim();
      if (!message || this.state.isLoading) return;

      // Clear input
      this.elements.input.value = '';
      
      // Add user message
      this.addMessage(message, 'user');
      
      // Show typing indicator
      this.showTyping(true);
      this.state.isLoading = true;
      this.elements.sendBtn.disabled = true;

      try {
        const response = await fetch(this.config.apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': this.config.apiKey,
          },
          body: JSON.stringify({
            message: message,
            conversationId: this.state.conversationId,
          }),
        });

        const data = await response.json();

        if (response.ok && data.message) {
          this.state.conversationId = data.conversationId;
          this.addMessage(data.message, 'bot');
          this.saveConversation();
          
          // Play sound
          if (this.config.soundEnabled) {
            this.playNotificationSound();
          }
        } else {
          throw new Error(data.error || 'Erreur de communication');
        }
      } catch (error) {
        console.error('ChatbotWidget error:', error);
        this.addMessage('Désolé, une erreur est survenue. Veuillez réessayer.', 'bot');
      } finally {
        this.showTyping(false);
        this.state.isLoading = false;
        this.elements.sendBtn.disabled = false;
      }
    },

    // ============================================
    // AJOUTER UN MESSAGE
    // ============================================
    addMessage: function(text, type) {
      const messageDiv = document.createElement('div');
      messageDiv.className = `cb-message cb-message-${type}`;

      const time = new Date().toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      messageDiv.innerHTML = `
        <div class="cb-message-avatar">
          ${this.getIcon(type === 'user' ? 'user' : 'bot')}
        </div>
        <div>
          <div class="cb-message-content">${this.escapeHtml(text)}</div>
          <div class="cb-message-time">${time}</div>
        </div>
      `;

      // Remove welcome message if it exists
      const welcome = this.elements.messages.querySelector('.cb-welcome');
      if (welcome) {
        welcome.remove();
      }

      this.elements.messages.appendChild(messageDiv);
      this.scrollToBottom();

      // Store message
      this.state.messages.push({ text, type, time: Date.now() });
    },

    // ============================================
    // TYPING INDICATOR
    // ============================================
    showTyping: function(show) {
      this.state.isTyping = show;
      if (show) {
        this.elements.typing.classList.add('cb-visible');
        this.elements.messages.appendChild(this.elements.typing);
      } else {
        this.elements.typing.classList.remove('cb-visible');
      }
      this.scrollToBottom();
    },

    // ============================================
    // HELPERS
    // ============================================
    scrollToBottom: function() {
      setTimeout(() => {
        this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
      }, 100);
    },

    escapeHtml: function(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    },

    playNotificationSound: function() {
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.1;
        
        oscillator.start();
        setTimeout(() => oscillator.stop(), 100);
      } catch (e) {
        // Audio not supported
      }
    },

    // ============================================
    // PERSISTENCE (LocalStorage)
    // ============================================
    saveConversation: function() {
      try {
        localStorage.setItem('cb_conversation_' + this.config.apiKey, JSON.stringify({
          conversationId: this.state.conversationId,
          messages: this.state.messages.slice(-50), // Keep last 50 messages
        }));
      } catch (e) {}
    },

    loadConversation: function() {
      try {
        const saved = localStorage.getItem('cb_conversation_' + this.config.apiKey);
        if (saved) {
          const data = JSON.parse(saved);
          this.state.conversationId = data.conversationId;
          
          // Restore messages
          if (data.messages && data.messages.length > 0) {
            // Remove welcome message
            const welcome = this.elements.messages.querySelector('.cb-welcome');
            if (welcome) welcome.remove();
            
            data.messages.forEach(msg => {
              this.addMessage(msg.text, msg.type);
            });
          }
        }
      } catch (e) {}
    },

    // ============================================
    // PUBLIC METHODS
    // ============================================
    destroy: function() {
      if (this.elements.container) {
        this.elements.container.remove();
      }
      const styles = document.getElementById('cb-styles');
      if (styles) styles.remove();
    },

    setThemeColor: function(color) {
      this.config.themeColor = color;
      this.destroy();
      this.injectStyles();
      this.createWidget();
      this.bindEvents();
    },
  };

  // Exposer globalement
  window.ChatbotWidget = ChatbotWidget;

  // Auto-init si data attributes présents
  document.addEventListener('DOMContentLoaded', function() {
    const script = document.querySelector('script[data-chatbot-key]');
    if (script) {
      ChatbotWidget.init({
        apiKey: script.getAttribute('data-chatbot-key'),
        themeColor: script.getAttribute('data-theme-color') || '#0066FF',
        position: script.getAttribute('data-position') || 'bottom-right',
      });
    }
  });

})();
