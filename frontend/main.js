import './style.css';
import { animate, stagger, random } from 'animejs';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Audio Synthesizer (AudioContext) ---
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function playSound(type) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        if (type === 'click') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.05);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);
        } else if (type === 'whoosh') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.2);
        }
    }

    // --- DOM Elements ---
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const sendBtn = document.getElementById('send-btn');
    const historyList = document.getElementById('history-list');
    const fileUpload = document.getElementById('file-upload');
    const filePreview = document.getElementById('file-preview');
    
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeModal = document.querySelector('.close-modal');
    const saveSettings = document.querySelector('.save-settings');
    const systemPromptInput = document.getElementById('system-prompt');
    const sidebarLogo = document.getElementById('sidebar-logo');
    
    // --- Model Selector Dropdown ---
    const modelDropdownBtn = document.getElementById('model-dropdown-btn');
    const modelDropdownMenu = document.getElementById('model-dropdown-menu');
    let modelDropdownOpen = false;

    if (modelDropdownBtn && modelDropdownMenu) {
        modelDropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            playSound('click');
            modelDropdownOpen = !modelDropdownOpen;
            
            if (modelDropdownOpen) {
                modelDropdownMenu.style.display = 'block';
                animate(modelDropdownMenu, {
                    opacity: [0, 1],
                    translateY: [-10, 0],
                    duration: 300,
                    easing: 'easeOutExpo'
                });
                animate(modelDropdownBtn.querySelector('i'), {
                    rotate: 180,
                    duration: 300,
                    easing: 'easeOutExpo'
                });
            } else {
                animate(modelDropdownMenu, {
                    opacity: [1, 0],
                    translateY: [0, -10],
                    duration: 200,
                    easing: 'easeInExpo',
                    complete: () => {
                        modelDropdownMenu.style.display = 'none';
                    }
                });
                animate(modelDropdownBtn.querySelector('i'), {
                    rotate: 0,
                    duration: 300,
                    easing: 'easeOutExpo'
                });
            }
        });

        // Close on clicking elsewhere
        document.addEventListener('click', (e) => {
            if (modelDropdownOpen && !modelDropdownBtn.contains(e.target) && !modelDropdownMenu.contains(e.target)) {
                modelDropdownOpen = false;
                animate(modelDropdownMenu, {
                    opacity: [1, 0],
                    translateY: [0, -10],
                    duration: 200,
                    easing: 'easeInExpo',
                    complete: () => {
                        modelDropdownMenu.style.display = 'none';
                    }
                });
                animate(modelDropdownBtn.querySelector('i'), {
                    rotate: 0,
                    duration: 300,
                    easing: 'easeOutExpo'
                });
            }
        });
    }

    let selectedFile = null;
    let isFirstMessage = true;

    // --- 2. Intro Animation ---
    const introScreen = document.getElementById('intro-screen');
    const introLogoImg = document.querySelector('.intro-logo img');
    const appLayout = document.querySelector('.app-layout');
    const startAppBtn = document.getElementById('start-app-btn');
    
    if (introScreen && introLogoImg && startAppBtn && sidebarLogo) {
        // Najpierw pokaż logo i przycisk (po załadowaniu strony)
        setTimeout(() => {
            animate('.intro-logo img', {
                opacity: [0, 1],
                scale: [0.8, 1],
                duration: 1000,
                easing: 'easeOutExpo'
            });
            animate(startAppBtn, {
                opacity: [0, 1],
                translateY: [20, 0],
                duration: 800,
                delay: 400,
                easing: 'easeOutExpo'
            });
        }, 100);

        // Kiedy użytkownik kliknie przycisk
        startAppBtn.addEventListener('click', () => {
            // Animacja zniknięcia przycisku
            animate(startAppBtn, {
                opacity: 0,
                duration: 300,
                easing: 'easeInQuad'
            });

            // Odtworzenie intro.mp3 z obsługą ewentualnej blokady Autoplay
            const introAudio = new Audio('/sounds/intro.mp3');
            introAudio.volume = 1.0; // Głośność ustawiona na 100%
            introAudio.play().catch(e => console.log("Autoplay zablokowany przez przeglądarkę, intro bez dźwięku.", e));
            
            const targetRect = sidebarLogo.getBoundingClientRect();
            // Przybliżone wyliczenie odległości ze środka do sidebar-logo
            const startX = window.innerWidth / 2 - targetRect.left - targetRect.width / 2;
            const startY = window.innerHeight / 2 - targetRect.top - targetRect.height / 2;

            // Przelot logo
            animate('.intro-logo img', {
                translateX: -startX,
                translateY: -startY,
                scale: 0.45, // Zmniejszenie do rozmiaru docelowego dla obrazka
                duration: 800,
                easing: 'easeOutExpo'
            });
            
            // Odkrycie aplikacji
            animate(introScreen, {
                opacity: 0,
                duration: 300,
                delay: 600,
                easing: 'linear',
                complete: () => {
                    introScreen.style.display = 'none';
                    appLayout.style.opacity = '1';
                    
                    animate('.sidebar', {
                        translateX: [-260, 0],
                        opacity: [0, 1],
                        duration: 800,
                        easing: 'easeOutExpo'
                    });
                    animate('.chat-area', {
                        opacity: [0, 1],
                        translateY: [20, 0],
                        duration: 800,
                        delay: 200,
                        easing: 'easeOutExpo'
                    });
                }
            });
        });
    } else {
        if(appLayout) appLayout.style.opacity = '1';
    }

    // Inicjalizacja zachowania
    const savedPrompt = localStorage.getItem('xeon_system_prompt');
    if (savedPrompt && systemPromptInput) {
        systemPromptInput.value = savedPrompt;
    }

    // Kliknięcie logo (powrót)
    if (sidebarLogo) {
        sidebarLogo.addEventListener('click', () => {
            playSound('click');
            chatBox.innerHTML = `
                <div class="message system-message">
                    XEONAI initialized. How can I help you today?
                </div>
            `;
            isFirstMessage = true;
            animate(sidebarLogo, { scale: [0.95, 1], duration: 300 });
        });
    }

    // --- 3. Settings Modal Logic ---
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            playSound('whoosh');
            settingsModal.style.display = 'flex';
            animate('.modal-content', {
                scale: [0.9, 1],
                opacity: [0, 1],
                duration: 300,
                easing: 'easeOutExpo'
            });
            animate(settingsModal, { opacity: [0, 1], duration: 200, easing: 'linear' });
        });
    }

    function closeSettings() {
        playSound('click');
        animate('.modal-content', {
            scale: [1, 0.9],
            opacity: [1, 0],
            duration: 200,
            easing: 'easeInExpo'
        });
        animate(settingsModal, { 
            opacity: [1, 0], 
            duration: 200, 
            easing: 'linear',
            complete: () => settingsModal.style.display = 'none'
        });
    }

    if (closeModal) {
        closeModal.addEventListener('click', closeSettings);
    }
    
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            playSound('click');
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => {
                c.classList.remove('active');
                c.style.opacity = '0';
            });
            
            btn.classList.add('active');
            const target = document.getElementById('tab-' + btn.dataset.tab);
            target.classList.add('active');
            animate(target, { opacity: [0, 1], translateY: [10, 0], duration: 300, easing: 'easeOutQuad' });
        });
    });

    if (saveSettings) {
        saveSettings.addEventListener('click', () => {
            playSound('click');
            if (systemPromptInput) {
                localStorage.setItem('xeon_system_prompt', systemPromptInput.value);
            }
            alert('Settings saved locally!');
            closeSettings();
        });
    }

    // --- 4. File and Chat API Logic ---
    if (fileUpload) {
        fileUpload.addEventListener('change', (e) => {
            selectedFile = e.target.files[0];
            if (selectedFile) {
                filePreview.textContent = `Attached: ${selectedFile.name}`;
                filePreview.style.display = 'block';
            } else {
                filePreview.style.display = 'none';
            }
        });
    }

    function addToHistory(text) {
        const historyItem = document.createElement('a');
        historyItem.href = '#';
        historyItem.classList.add('history-item');
        historyItem.innerHTML = `<i class="fa-regular fa-message"></i> ${text.substring(0, 25)}...`;
        
        if (historyList.firstChild) {
            historyList.insertBefore(historyItem, historyList.firstChild);
        } else {
            historyList.appendChild(historyItem);
        }

        animate(historyItem, {
            opacity: [0, 1],
            translateX: [-10, 0],
            duration: 500,
            easing: 'easeOutQuad'
        });
    }

    function appendMessage(text, sender, isHtml = false) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message');
        msgDiv.classList.add(sender === 'user' ? 'user-message' : (sender === 'error' ? 'error-message' : 'bot-message'));
        
        if (isHtml) {
            msgDiv.innerHTML = text;
        } else {
            msgDiv.textContent = text;
        }

        chatBox.appendChild(msgDiv);
        
        // Smooth scroll with anime.js
        animate(chatBox, {
            scrollTop: chatBox.scrollHeight,
            duration: 400,
            easing: 'easeOutExpo'
        });
        
        animate(msgDiv, {
            opacity: [0, 1],
            translateY: [10, 0],
            duration: 300,
            easing: 'easeOutQuad'
        });

        return msgDiv;
    }

    // --- Main Chat Loop ---
    if (chatForm) {
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = userInput.value.trim();
            if (!text && !selectedFile) return;

            playSound('click');

            if (isFirstMessage && text) {
                addToHistory(text);
                isFirstMessage = false;
            }

            if (text) appendMessage(text, 'user');
            if (selectedFile) appendMessage(`[Attached file: ${selectedFile.name}]`, 'user');
            
            userInput.value = '';

            const typingDiv = document.createElement('div');
            typingDiv.classList.add('message', 'bot-message');
            typingDiv.innerHTML = `
                <div class="typing-indicator">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>
            `;
            chatBox.appendChild(typingDiv);
            animate(chatBox, {
                scrollTop: chatBox.scrollHeight,
                duration: 400,
                easing: 'easeOutExpo'
            });

            const dots = typingDiv.querySelectorAll('.dot');
            const typingAnim = animate(dots, {
                translateY: [-3, 3],
                duration: 400,
                direction: 'alternate',
                loop: true,
                delay: stagger(100),
                easing: 'easeInOutSine'
            });

            try {
                const formData = new FormData();
                if (text) formData.append('message', text);
                else formData.append('message', '[File sent without text]');
                
                if (selectedFile) {
                    formData.append('file', selectedFile);
                }
                
                const currentSystemPrompt = localStorage.getItem('xeon_system_prompt');
                if (currentSystemPrompt) {
                    formData.append('system_prompt', currentSystemPrompt);
                }

                const response = await fetch('/chat/', {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                typingAnim.pause();
                chatBox.removeChild(typingDiv);
                
                selectedFile = null;
                fileUpload.value = '';
                filePreview.style.display = 'none';

                if (data.error) {
                    appendMessage(data.error, 'error');
                } else if (data.response) {
                    const finalMsg = typeof data.response === 'string' 
                        ? data.response 
                        : JSON.stringify(data.response, null, 2);
                    appendMessage(finalMsg, 'bot');
                    playSound('whoosh'); // Dźwięk wiadomości zwrotnej
                } else {
                    appendMessage("Unknown server error.", 'error');
                }

            } catch (err) {
                typingAnim.pause();
                chatBox.removeChild(typingDiv);
                appendMessage("Failed to connect to the server.", 'error');
            }
        });
    }

    const newChatBtn = document.querySelector('.new-chat-btn');
    if (newChatBtn) {
        newChatBtn.addEventListener('click', () => {
            playSound('click');
            chatBox.innerHTML = `
                <div class="message system-message">
                    XEONAI initialized. How can I help you today?
                </div>
            `;
            
            isFirstMessage = true;

            animate(newChatBtn, {
                scale: [0.95, 1],
                duration: 300,
                easing: 'easeOutQuad'
            });
        });
    }

    // --- AUTH MODAL LOGIC ---
    const authModal = document.getElementById('auth-modal');
    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');
    const closeAuthBtn = document.querySelector('.close-auth');
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    const authSlider = document.querySelector('.auth-slider');
    const loginRedirectBtn = document.querySelector('.login-redirect-btn');

    function openAuthModal(targetFormId) {
        if (!authModal) return;
        authModal.style.display = 'flex';
        playSound('click');
        animate(authModal, {
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutQuad'
        });
        animate('.auth-modal-content', {
            scale: [0.9, 1],
            opacity: [0, 1],
            duration: 400,
            easing: 'easeOutExpo'
        });

        // Switch to appropriate tab
        if (targetFormId) {
            authTabs.forEach(tab => {
                if (tab.dataset.target === targetFormId) {
                    tab.click();
                }
            });
        }
    }

    function closeAuthModal() {
        playSound('click');
        animate(authModal, {
            opacity: 0,
            duration: 300,
            easing: 'easeInQuad',
            complete: () => {
                authModal.style.display = 'none';
            }
        });
    }

    if (loginBtn) loginBtn.addEventListener('click', () => openAuthModal('login-form'));
    if (signupBtn) signupBtn.addEventListener('click', () => openAuthModal('signup-form'));
    if (loginRedirectBtn) {
        loginRedirectBtn.addEventListener('click', () => {
            // Close settings first
            closeModal.click();
            setTimeout(() => openAuthModal('login-form'), 300);
        });
    }
    if (closeAuthBtn) closeAuthBtn.addEventListener('click', closeAuthModal);

    // Auth tabs logic
    if (authTabs.length > 0) {
        authTabs.forEach((tab, index) => {
            tab.addEventListener('click', (e) => {
                playSound('click');
                authTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Animate slider
                const tabWidth = 100 / authTabs.length;
                animate(authSlider, {
                    left: `${index * tabWidth}%`,
                    duration: 300,
                    easing: 'easeOutExpo'
                });

                // Switch forms
                const targetId = tab.dataset.target;
                authForms.forEach(form => {
                    if (form.id === targetId) {
                        form.classList.add('active');
                        animate(form, {
                            opacity: [0, 1],
                            translateX: [20, 0],
                            duration: 400,
                            easing: 'easeOutExpo'
                        });
                    } else {
                        form.classList.remove('active');
                        animate(form, {
                            opacity: 0,
                            translateX: -20,
                            duration: 300,
                            easing: 'easeInQuad'
                        });
                    }
                });
            });
        });
    }

    // --- NEW SETTINGS INTERACTIONS (MOCK) ---
    const exportBtn = document.getElementById('export-btn');
    const deleteChatsBtn = document.getElementById('delete-chats-btn');
    
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            playSound('click');
            alert('Your chat history is ready to export. (Mock feature)');
        });
    }

    if (deleteChatsBtn) {
        deleteChatsBtn.addEventListener('click', () => {
            playSound('click');
            if(confirm('Are you sure you want to permanently delete all chats? This cannot be undone.')) {
                chatBox.innerHTML = `
                    <div class="message system-message">
                        History cleared. Start a new conversation.
                    </div>
                `;
                isFirstMessage = true;
                const historyList = document.getElementById('history-list');
                if(historyList) historyList.innerHTML = '';
            }
        });
    }

});
