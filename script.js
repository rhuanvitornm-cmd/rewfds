document.addEventListener('DOMContentLoaded', () => {
    const startChatBtn = document.getElementById('start-chat');
    const subscribeBtn = document.querySelector('.subscribe-btn');
    const buyMinutesScreen = document.getElementById('buy-minutes-screen');
    const endTrialMessageModal = document.getElementById('end-trial-message-modal');
    const acquireMinutesBtn = document.getElementById('acquire-minutes-btn');
    const homeScreen = document.getElementById('home-screen');
    const chatScreen = document.getElementById('chat-screen');
    const loadingScreen = document.getElementById('loading-screen');
    const matchScreen = document.getElementById('match-screen');
    const backBtns = document.querySelectorAll('.back-btn');
    const matchBtn = document.querySelector('.match-btn');
    const navBtns = document.querySelectorAll('.nav-btn');

    const micBtn = document.getElementById('mic-btn');
    const videoBtn = document.getElementById('video-btn');
    const settingsBtn = document.getElementById('settings-btn');
    const cameraSettingsMenu = document.getElementById('camera-settings-menu');
    const cameraOptionsContainer = document.getElementById('camera-options');
    const userVideo = document.getElementById('user-video');
    const userVideoMini = document.getElementById('user-video-mini');
    const miniUserVideo = document.getElementById('mini-user-video');
    const matchVideo = document.getElementById('match-video');

    const matchName = document.getElementById('match-name');
    const matchId = document.getElementById('match-id');
    const matchAvatar = document.getElementById('match-avatar');

    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');

    let chatCount = 0;
    const maxChats = 3;
    let localStream = null;

    const matchData = [
        { name: 'Monalicha', id: 'ID: 11804151', video: 'match_video_1.mp4', avatar: 'avatar_1.png' },
        { name: 'Alice', id: 'ID: 85274196', video: 'match_video_2.mp4', avatar: 'avatar_2.png' },
        { name: 'Carla', id: 'ID: 74185296', video: 'match_video_3.mp4', avatar: 'avatar_3.png' }
    ];
    
    function showScreen(screen) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        screen.classList.add('active');
    }

    async function startUserVideo(deviceId = null) {
        const constraints = {
            video: { deviceId: deviceId ? { exact: deviceId } : undefined },
            audio: true
        };
        
        try {
            localStream = await navigator.mediaDevices.getUserMedia(constraints);
            userVideo.srcObject = localStream;
            userVideoMini.srcObject = localStream;
            miniUserVideo.srcObject = localStream;
            videoBtn.classList.add('active');
            micBtn.classList.add('active');
        } catch (err) {
            console.error("Erro ao acessar a câmera e o microfone: ", err);
            alert("Por favor, permita o acesso à sua câmera e microfone para continuar.");
            showScreen(homeScreen);
        }
    }
    
    function stopStream() {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            localStream = null;
        }
    }

    function startMatchChat() {
        if (chatCount >= maxChats) {
            endTrialMessageModal.classList.add('active');
            return;
        }
        
        showScreen(loadingScreen);

        setTimeout(() => {
            showScreen(matchScreen);
            
            const currentMatch = matchData[chatCount];
            matchVideo.src = currentMatch.video;
            matchAvatar.src = currentMatch.avatar;
            matchName.textContent = currentMatch.name;
            matchId.textContent = currentMatch.id;
            
            matchVideo.play();
            
            setTimeout(() => {
                matchVideo.pause();
                
                if (chatCount < maxChats - 1) {
                    showScreen(homeScreen);
                } else {
                    showScreen(homeScreen);
                    endTrialMessageModal.classList.add('active');
                }
                chatCount++;
            }, 30000);
        }, 3000);
    }

    startChatBtn.addEventListener('click', () => {
        if (chatCount < maxChats) {
            showScreen(chatScreen);
            startUserVideo();
        } else {
            endTrialMessageModal.classList.add('active');
        }
    });

    backBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            stopStream();
            showScreen(homeScreen);
        });
    });

    matchBtn.addEventListener('click', startMatchChat);
    
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            matchVideo.pause();
            
            if (chatCount < maxChats - 1) {
                chatCount++;
                showScreen(homeScreen);
            } else {
                chatCount++;
                showScreen(homeScreen);
                endTrialMessageModal.classList.add('active');
            }
        });
    });

    sendBtn.addEventListener('click', () => {
        const message = chatInput.value;
        if (message.trim() !== "") {
            console.log("Mensagem enviada: " + message);
            chatInput.value = "";
        }
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendBtn.click();
        }
    });

    micBtn.addEventListener('click', () => {
        if (localStream) {
            const audioTrack = localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                micBtn.classList.toggle('active');
            }
        }
    });

    videoBtn.addEventListener('click', () => {
        if (localStream) {
            const videoTrack = localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                videoBtn.classList.toggle('active');
            }
        }
    });
    
    settingsBtn.addEventListener('click', async () => {
        cameraOptionsContainer.innerHTML = '';
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        
        videoDevices.forEach(device => {
            const button = document.createElement('div');
            button.classList.add('settings-item');
            button.textContent = device.label || `Câmera ${device.label.toLowerCase().includes('front') ? 'frontal' : 'traseira'}`;
            button.addEventListener('click', () => {
                stopStream();
                startUserVideo(device.deviceId);
                closeSettingsMenu();
            });
            cameraOptionsContainer.appendChild(button);
        });
        
        cameraSettingsMenu.classList.add('active');
    });

    window.closeSettingsMenu = function() {
        cameraSettingsMenu.classList.remove('active');
    };

    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', () => {
            buyMinutesScreen.classList.add('active');
        });
    }
    
    acquireMinutesBtn.addEventListener('click', () => {
        endTrialMessageModal.classList.remove('active');
        buyMinutesScreen.classList.add('active');
    });

    window.closeBuyMinutesScreen = function() {
        buyMinutesScreen.classList.remove('active');
    };
    
    const purchaseButtons = buyMinutesScreen.querySelectorAll('.buy-btn');
    purchaseButtons.forEach(button => {
        button.addEventListener('click', () => {
            const link = button.getAttribute('href');
            window.location.href = link;
        });
    });
});