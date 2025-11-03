document.addEventListener('DOMContentLoaded', () => {
    // Socket.io connection
    const socket = io();
    let currentRoom = null;
    
    // DOM elements
    const joinRoomSection = document.getElementById('joinRoomSection');
    const roomSection = document.getElementById('roomSection');
    const roomKeyInput = document.getElementById('roomKey');
    const joinRoomBtn = document.getElementById('joinRoomBtn');
    const currentRoomDisplay = document.getElementById('currentRoom');
    const leaveRoomBtn = document.getElementById('leaveRoomBtn');
    const fileInput = document.getElementById('fileInput');
    const dropArea = document.getElementById('dropArea');
    const fileList = document.getElementById('fileList');
    const shareLink = document.getElementById('shareLink');
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    
    // Join room handler
    joinRoomBtn.addEventListener('click', () => {
        const roomKey = roomKeyInput.value.trim();
        if (!roomKey) return;
        
        socket.emit('joinRoom', roomKey);
        currentRoom = roomKey;
        currentRoomDisplay.textContent = roomKey;
        joinRoomSection.classList.add('hidden');
        roomSection.classList.remove('hidden');
        
        // Update share link
        shareLink.value = `${window.location.origin}?room=${roomKey}`;
    });
    
    // Leave room handler
    leaveRoomBtn.addEventListener('click', () => {
        socket.emit('leaveRoom', currentRoom);
        currentRoom = null;
        roomSection.classList.add('hidden');
        joinRoomSection.classList.remove('hidden');
        fileList.innerHTML = '';
    });
    
    // Copy link handler
    copyLinkBtn.addEventListener('click', () => {
        shareLink.select();
        document.execCommand('copy');
        showToast('Link copied to clipboard!');
    });
    
    // File input handler
    fileInput.addEventListener('change', handleFiles);
    
    // Drag and drop handlers
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight() {
        dropArea.classList.add('drag-over');
    }
    
    function unhighlight() {
        dropArea.classList.remove('drag-over');
    }
    
    dropArea.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles({ target: { files } });
    }
    
    // Handle selected files
    function handleFiles(e) {
        const files = e.target.files;
        if (!files.length) return;
        
        Array.from(files).forEach(file => {
            uploadFile(file);
        });
    }
    
    // Upload file to server
    function uploadFile(file) {
        const reader = new FileReader();
        const fileId = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        
        // Create file item in UI
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item bg-gray-50 rounded-lg p-3 flex items-center';
        fileItem.innerHTML = `
            <div class="flex-grow">
                <div class="flex items-center">
                    <i data-feather="file" class="mr-2 text-gray-500"></i>
                    <span class="file-name truncate max-w-xs">${file.name}</span>
                </div>
                <div class="progress-container mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div class="progress-bar h-full bg-blue-500 rounded-full" style="width: 0%"></div>
                </div>
            </div>
            <div class="file-size ml-2 text-sm text-gray-500">${formatFileSize(file.size)}</div>
        `;
        fileList.appendChild(fileItem);
        feather.replace();
        
        const progressBar = fileItem.querySelector('.progress-bar');
        
        // Simulate upload progress (in a real app, you'd use actual upload progress)
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 10;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                
                // Notify room about new file
                socket.emit('newFile', {
                    room: currentRoom,
                    file: {
                        id: fileId,
                        name: file.name,
                        size: file.size,
                        type: file.type
                    }
                });
                
                // Update UI when upload completes
                setTimeout(() => {
                    fileItem.innerHTML = `
                        <div class="flex items-center">
                            <i data-feather="check-circle" class="mr-2 text-green-500"></i>
                            <span class="file-name truncate max-w-xs">${file.name}</span>
                        </div>
                        <div class="file-size ml-2 text-sm text-gray-500">${formatFileSize(file.size)}</div>
                        <button class="download-btn ml-2 text-blue-500 hover:text-blue-700">
                            <i data-feather="download"></i>
                        </button>
                    `;
                    feather.replace();
                    
                    // Add download handler
                    fileItem.querySelector('.download-btn').addEventListener('click', () => {
                        // In a real app, this would trigger the actual file download
                        showToast('Preparing download...');
                    });
                }, 300);
            }
            progressBar.style.width = `${progress}%`;
        }, 200);
    }
    
    // Socket.io event listeners
    socket.on('fileAdded', (file) => {
        if (file.room !== currentRoom) return;
        
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item bg-gray-50 rounded-lg p-3 flex items-center';
        fileItem.innerHTML = `
            <div class="flex items-center">
                <i data-feather="file" class="mr-2 text-gray-500"></i>
                <span class="file-name truncate max-w-xs">${file.name}</span>
            </div>
            <div class="file-size ml-2 text-sm text-gray-500">${formatFileSize(file.size)}</div>
            <button class="download-btn ml-2 text-blue-500 hover:text-blue-700">
                <i data-feather="download"></i>
            </button>
        `;
        fileList.appendChild(fileItem);
        feather.replace();
        
        fileItem.querySelector('.download-btn').addEventListener('click', () => {
            showToast('Preparing download...');
        });
    });
    
    // Check for room in URL
    const urlParams = new URLSearchParams(window.location.search);
    const roomParam = urlParams.get('room');
    if (roomParam) {
        roomKeyInput.value = roomParam;
        joinRoomBtn.click();
    }
    
    // Helper functions
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
});