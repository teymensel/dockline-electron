// Console Management
class ConsoleManager {
    constructor() {
        this.messages = [];
        this.maxMessages = 1000;
    }

    addMessage(type, message, timestamp = null) {
        const time = timestamp || new Date();
        const messageObj = {
            type,
            message,
            timestamp: time
        };

        this.messages.unshift(messageObj);
        
        // Keep only max messages
        if (this.messages.length > this.maxMessages) {
            this.messages = this.messages.slice(0, this.maxMessages);
        }

        this.renderMessage(messageObj);
    }

    renderMessage(messageObj) {
        const consoleContent = document.getElementById('consoleContent');
        if (!consoleContent) return;

        const time = messageObj.timestamp.toLocaleTimeString('tr-TR', { hour12: false });
        
        const messageEl = document.createElement('div');
        messageEl.className = `console-message ${messageObj.type}`;
        
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle',
            warning: 'fa-exclamation-triangle'
        };

        messageEl.innerHTML = `
            <span class="console-time">[${time}]</span>
            <span class="console-icon"><i class="fas ${iconMap[messageObj.type] || 'fa-info-circle'}"></i></span>
            <span class="console-text">${messageObj.message}</span>
        `;

        consoleContent.insertBefore(messageEl, consoleContent.firstChild);
    }

    clear() {
        this.messages = [];
        const consoleContent = document.getElementById('consoleContent');
        if (consoleContent) {
            consoleContent.innerHTML = '';
        }
    }

    getMessages(type = null) {
        if (type) {
            return this.messages.filter(m => m.type === type);
        }
        return this.messages;
    }
}

// Initialize console manager
window.consoleManager = new ConsoleManager();

// Clear console button
document.addEventListener('DOMContentLoaded', () => {
    const clearBtn = document.getElementById('clearConsole');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            window.consoleManager.clear();
        });
    }
});



