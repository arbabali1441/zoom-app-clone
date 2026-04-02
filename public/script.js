const socket = io('/');
const videoGrid = document.getElementById('video-grid');
const messageList = document.getElementById('messageList');
const participantList = document.getElementById('participantList');

// State variables
let myVideoStream;
let myPeerId;
let isMicMuted = false;
let isVideOff = false;
let isScreenSharing = false;
let currentParticipants = [];
let myVideo = document.createElement('video');
myVideo.muted = true;
myVideo.id = 'my-video';

// Get user data from localStorage or create temp
const userId = localStorage.getItem('userId') || generateUserId();
const displayName = localStorage.getItem('displayName') || 'Anonymous';

// PeerJS Configuration
const peer = new Peer(undefined, {
  path: '/peerjs',
  host: '/',
  port: '3030',
  debug: true
});

// Initialize media stream
navigator.mediaDevices.getUserMedia({
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 }
  },
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true
  }
}).then(stream => {
  myVideoStream = stream;
  addVideoStream(myVideo, stream, displayName, true);

  // Handle incoming calls
  peer.on('call', call => {
    call.answer(stream);
    const video = document.createElement('video');
    call.on('stream', userVideoStream => {
      addVideoStream(video, userVideoStream, call.metadata?.displayName || 'User');
    });
    call.on('close', () => {
      video.remove();
    });
  });

  // Join room on peer connection ready
  peer.on('open', id => {
    myPeerId = id;
    socket.emit('join-room', ROOM_ID, userId, {
      displayName: displayName,
      peerId: id
    });
  });

}).catch(error => {
  console.error('❌ Error accessing media:', error);
  showNotification('Unable to access camera/microphone', 'error');
});

// Socket events
socket.on('user-connected', (userData) => {
  console.log('✅ User connected:', userData);
  if (myVideoStream && userData.peerId !== myPeerId) {
    connectToNewUser(userData.userId, userData.peerId, myVideoStream, userData.displayName);
  }
  updateParticipantCount();
  addParticipantToList(userData);
});

socket.on('user-disconnected', (data) => {
  console.log('❌ User disconnected:', data.userId);
  removeParticipantFromList(data.userId);
  updateParticipantCount();
});

socket.on('room-users', (users) => {
  users.forEach(userData => {
    if (myVideoStream && userData.peerId !== myPeerId) {
      connectToNewUser(userData.userId, userData.peerId, myVideoStream, userData.displayName);
    }
    addParticipantToList(userData);
  });
  updateParticipantCount();
});

socket.on('receive-message', (message) => {
  const messageElement = document.createElement('div');
  messageElement.className = 'p-3 bg-slate-700 rounded text-sm';
  messageElement.innerHTML = `
    <p class="font-semibold text-blue-400">${message.senderName}</p>
    <p class="text-white">${escapeHtml(message.content)}</p>
    <p class="text-gray-400 text-xs mt-1">${new Date(message.createdAt).toLocaleTimeString()}</p>
  `;
  messageList.appendChild(messageElement);
  messageList.scrollTop = messageList.scrollHeight;
});

socket.on('user-audio-toggled', (data) => {
  updateParticipantStatus(data.userId, { isMuted: data.isMuted });
});

socket.on('user-video-toggled', (data) => {
  updateParticipantStatus(data.userId, { isVideoOff: data.isVideoOff });
});

socket.on('message-error', (error) => {
  showNotification(error, 'error');
});

// Waiting room events
socket.on('waiting-room', (data) => {
  document.getElementById('waitingRoom').classList.remove('hidden');
  showNotification(data.message, 'info');
});

socket.on('joined-room', (data) => {
  document.getElementById('waitingRoom').classList.add('hidden');
  if (data.isHost) {
    // Show host controls
    document.getElementById('waitingList').classList.remove('hidden');
  }
});

socket.on('user-waiting', (userData) => {
  addWaitingUser(userData);
});

socket.on('waiting-users-update', (waiters) => {
  updateWaitingUsers(waiters);
});

socket.on('access-denied', (data) => {
  showNotification(data.message, 'error');
  // Redirect or show denied screen
  setTimeout(() => {
    window.location.href = '/';
  }, 3000);
});

// Functions
function connectToNewUser(userId, peerId, stream, displayName) {
  const call = peer.call(peerId, stream, {
    metadata: { displayName: displayName }
  });

  const video = document.createElement('video');
  call.on('stream', userVideoStream => {
    addVideoStream(video, userVideoStream, displayName);
  });
  call.on('close', () => {
    video.remove();
  });
}

function addVideoStream(video, stream, name = 'You', isLocal = false) {
  video.srcObject = stream;
  video.addEventListener('loadedmetadata', () => {
    video.play();
  });

  const wrapper = document.createElement('div');
  wrapper.className = 'relative bg-slate-700 rounded-lg overflow-hidden';
  wrapper.style.minHeight = '300px';

  const nameLabel = document.createElement('div');
  nameLabel.className = 'absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm z-10';
  nameLabel.textContent = name + (isLocal ? ' (You)' : '');

  wrapper.appendChild(video);
  wrapper.appendChild(nameLabel);
  videoGrid.appendChild(wrapper);
}

function toggleMicrophone() {
  const enabled = myVideoStream.getAudioTracks()[0].enabled;
  if (enabled) {
    myVideoStream.getAudioTracks()[0].enabled = false;
    isMicMuted = true;
    updateMuteButton();
    socket.emit('toggle-audio', { roomId: ROOM_ID, userId, isMuted: true });
  } else {
    myVideoStream.getAudioTracks()[0].enabled = true;
    isMicMuted = false;
    updateMuteButton();
    socket.emit('toggle-audio', { roomId: ROOM_ID, userId, isMuted: false });
  }
}

function toggleCamera() {
  const enabled = myVideoStream.getVideoTracks()[0].enabled;
  if (enabled) {
    myVideoStream.getVideoTracks()[0].enabled = false;
    isVideoOff = true;
    updateCameraButton();
    socket.emit('toggle-video', { roomId: ROOM_ID, userId, isVideoOff: true });
  } else {
    myVideoStream.getVideoTracks()[0].enabled = true;
    isVideoOff = false;
    updateCameraButton();
    socket.emit('toggle-video', { roomId: ROOM_ID, userId, isVideoOff: false });
  }
}

function toggleScreenShare() {
  navigator.mediaDevices.getDisplayMedia({
    video: { cursor: 'always' },
    audio: false
  }).then(screenStream => {
    const screenTrack = screenStream.getVideoTracks()[0];
    const sender = myVideoStream.getSenders().find(s => s.track && s.track.kind === 'video');
    
    sender.replaceTrack(screenTrack);
    isScreenSharing = true;
    updateScreenButton();

    screenTrack.onended = () => {
      sender.replaceTrack(myVideoStream.getVideoTracks()[0]);
      isScreenSharing = false;
      updateScreenButton();
      socket.emit('stop-screen-share', { roomId: ROOM_ID, userId });
    };

    socket.emit('start-screen-share', { roomId: ROOM_ID, userId });
  }).catch(error => {
    console.error('Screen share error:', error);
    showNotification('Cannot share screen', 'error');
  });
}

function sendMessage(event) {
  event.preventDefault();
  const input = document.getElementById('chatInput');
  const message = input.value.trim();

  if (message.length === 0) return;

  socket.emit('send-message', {
    roomId: ROOM_ID,
    userId,
    senderName: displayName,
    content: message
  });

  input.value = '';
}

function toggleChat() {
  document.getElementById('chatSidebar').classList.toggle('hidden');
  document.getElementById('chatBtn').classList.toggle('active');
}

function toggleParticipants() {
  document.getElementById('participantsSidebar').classList.toggle('hidden');
  document.getElementById('participantsBtn').classList.toggle('active');
}

function updateMuteButton() {
  const btn = document.getElementById('muteBtn');
  if (isMicMuted) {
    btn.classList.add('active');
    btn.innerHTML = '<i class="fas fa-microphone-slash"></i><span>Unmute</span>';
  } else {
    btn.classList.remove('active');
    btn.innerHTML = '<i class="fas fa-microphone"></i><span>Mute</span>';
  }
}

function updateCameraButton() {
  const btn = document.getElementById('cameraBtn');
  if (isVideoOff) {
    btn.classList.add('active');
    btn.innerHTML = '<i class="fas fa-video-slash"></i><span>Camera Off</span>';
  } else {
    btn.classList.remove('active');
    btn.innerHTML = '<i class="fas fa-video"></i><span>Camera</span>';
  }
}

function updateScreenButton() {
  const btn = document.getElementById('screenBtn');
  if (isScreenSharing) {
    btn.classList.add('active');
    btn.innerHTML = '<i class="fas fa-stop-circle"></i><span>Stop Share</span>';
  } else {
    btn.classList.remove('active');
    btn.innerHTML = '<i class="fas fa-share-square"></i><span>Share</span>';
  }
}

function addParticipantToList(userData) {
  if (!currentParticipants.find(p => p.userId === userData.userId)) {
    currentParticipants.push(userData);
    updateParticipantList();
  }
}

function removeParticipantFromList(userId) {
  currentParticipants = currentParticipants.filter(p => p.userId !== userId);
  updateParticipantList();
}

function updateParticipantList() {
  participantList.innerHTML = '';
  currentParticipants.forEach(participant => {
    const item = document.createElement('div');
    item.className = 'p-3 bg-slate-700 rounded flex items-center space-x-2';
    item.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">
        ${participant.displayName[0].toUpperCase()}
      </div>
      <div>
        <p class="text-white text-sm font-semibold">${participant.displayName}</p>
        <p class="text-gray-400 text-xs">Connected</p>
      </div>
    `;
    participantList.appendChild(item);
  });
}

function updateParticipantStatus(userId, status) {
  const participant = currentParticipants.find(p => p.userId === userId);
  if (participant) {
    Object.assign(participant, status);
    updateParticipantList();
  }
}

function updateParticipantCount() {
  document.getElementById('participantCount').innerHTML =
    `<i class="fas fa-users"></i> ${currentParticipants.length + 1} participant${currentParticipants.length !== 0 ? 's' : ''}`;
}

function leaveMeeting() {
  myVideoStream.getTracks().forEach(track => track.stop());
  socket.emit('leave-room', ROOM_ID);
  window.location.href = '/';
}

function copyRoomLink() {
  const link = `${window.location.origin}/room/${ROOM_ID}`;
  navigator.clipboard.writeText(link).then(() => {
    showNotification('Meeting link copied!', 'success');
  });
}

function showNotification(message, type = 'info') {
  // Toast notification
  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 px-6 py-3 rounded text-white z-50 ${
    type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-green-600' : 'bg-blue-600'
  }`;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

function generateUserId() {
  const id = 'user_' + Math.random().toString(36).substr(2, 9);
  localStorage.setItem('userId', id);
  return id;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Waiting room functions
function addWaitingUser(userData) {
  const waitingUsers = document.getElementById('waitingUsers');
  const item = document.createElement('div');
  item.className = 'p-3 bg-yellow-900 rounded flex items-center justify-between';
  item.id = `waiting-${userData.userId}`;
  item.innerHTML = `
    <div class="flex items-center space-x-2">
      <div class="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-white text-sm font-bold">
        ${userData.displayName[0].toUpperCase()}
      </div>
      <div>
        <p class="text-white text-sm font-semibold">${userData.displayName}</p>
        <p class="text-gray-400 text-xs">Waiting</p>
      </div>
    </div>
    <div class="flex space-x-2">
      <button onclick="approveUser('${userData.userId}')" class="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700">Approve</button>
      <button onclick="denyUser('${userData.userId}')" class="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700">Deny</button>
    </div>
  `;
  waitingUsers.appendChild(item);
}

function updateWaitingUsers(waiters) {
  const waitingUsers = document.getElementById('waitingUsers');
  waitingUsers.innerHTML = '';
  waiters.forEach(userData => addWaitingUser(userData));
}

function approveUser(userId) {
  socket.emit('approve-user', ROOM_ID, userId);
  document.getElementById(`waiting-${userId}`).remove();
}

function denyUser(userId) {
  socket.emit('deny-user', ROOM_ID, userId);
  document.getElementById(`waiting-${userId}`).remove();
}

// Initialize and hook CSP-safe event handlers
function initializeRoomControls() {
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  const muteBtn = document.getElementById('muteBtn');
  const cameraBtn = document.getElementById('cameraBtn');
  const screenBtn = document.getElementById('screenBtn');
  const chatBtn = document.getElementById('chatBtn');
  const participantsBtn = document.getElementById('participantsBtn');
  const leaveBtn = document.getElementById('leaveBtn');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const participantsCloseBtn = document.getElementById('participantsCloseBtn');
  const chatForm = document.getElementById('chatForm');

  if (copyLinkBtn) copyLinkBtn.addEventListener('click', copyRoomLink);
  if (muteBtn) muteBtn.addEventListener('click', toggleMicrophone);
  if (cameraBtn) cameraBtn.addEventListener('click', toggleCamera);
  if (screenBtn) screenBtn.addEventListener('click', toggleScreenShare);
  if (chatBtn) chatBtn.addEventListener('click', toggleChat);
  if (participantsBtn) participantsBtn.addEventListener('click', toggleParticipants);
  if (leaveBtn) leaveBtn.addEventListener('click', leaveMeeting);
  if (chatCloseBtn) chatCloseBtn.addEventListener('click', toggleChat);
  if (participantsCloseBtn) participantsCloseBtn.addEventListener('click', toggleParticipants);

  if (chatForm) {
    chatForm.addEventListener('submit', sendMessage);
  }

  updateParticipantList();
  updateParticipantCount();
}

document.addEventListener('DOMContentLoaded', initializeRoomControls);

// Initialize
updateParticipantList();


const playStop = () => {
  let enabled = myVideoStream.getVideoTracks()[0].enabled;
  if (enabled) {
    myVideoStream.getVideoTracks()[0].enabled = false;
    setPlayVideo()
  } else {
    setStopVideo()
    myVideoStream.getVideoTracks()[0].enabled = true;
  }
}

const setStopVideo = () => {
  const html = `
    <i class="fas fa-video"></i>
    <span>Stop Video</span>
  `
  document.querySelector('.main__video_button').innerHTML = html;
}







const setPlayVideo = () => {
  const html = `
  <i class="stop fas fa-video-slash"></i>
    <span>Play Video</span>
  `
  document.querySelector('.main__video_button').innerHTML = html;
}
