class NeteaseMusicPlayer {
    constructor() {
        // DOM元素
        this.audio = document.getElementById('audioPlayer');
        this.currentAlbum = document.getElementById('currentAlbum');
        this.currentTitle = document.getElementById('currentTitle');
        this.currentArtist = document.getElementById('currentArtist');
        this.currentAlbumName = document.getElementById('currentAlbumName');
        this.currentDuration = document.getElementById('currentDuration');
        this.currentTime = document.getElementById('currentTime');
        this.totalTime = document.getElementById('totalTime');
        this.progressBar = document.getElementById('progressBar');
        this.progressBarContainer = document.querySelector('.progress-bar-container');
        this.progressHandle = document.querySelector('.progress-handle');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.volumeBtn = document.getElementById('volumeBtn');
        this.volumeBar = document.querySelector('.volume-bar');
        this.volumeProgress = document.getElementById('volumeProgress');
        this.songList = document.getElementById('songList');
        this.songCount = document.getElementById('songCount');
        this.backgroundImage = document.querySelector('.background img');
        this.albumCover = document.getElementById('currentAlbum');
        
        // 状态变量
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.isDragging = false;
        this.isShuffle = false;
        this.repeatMode = 0; // 0: 不循环, 1: 单曲循环, 2: 列表循环
        this.isVolumeDragging = false;
        this.volume = 1.0; // 将音量初始化为最大值，确保能听到声音
        
        // 播放历史记录
        this.playHistory = [];
        
        // 歌曲列表（使用本地素材）
        this.songs = [
            {
                title: '山海',
                artist: '华晨宇',
                album: '未知专辑',
                duration: '00:00',
                audioUrl: 'yinyue/M500001WcPCx3IVNZD.mp3',
                coverUrl: 'tu/hcy.jpg',
                backgroundUrl: 'tu/hcy.jpg'
            },
            {
                title: '明天会更好',
                artist: '华晨宇',
                album: '未知专辑',
                duration: '00:00',
                audioUrl: 'yinyue/M500002uc5CV3IgLIJ.mp3',
                coverUrl: 'tu/hcy2.jpg',
                backgroundUrl: 'tu/hcy2.jpg'
            },
            {
                title: '你曾是少年',
                artist: '华晨宇',
                album: '专辑3',
                duration: '03:45',
                audioUrl: 'yinyue/M500000I5m3H30WTm1.mp3',
                coverUrl: 'tu/hcy3.jpg',
                backgroundUrl: 'tu/hcy3.jpg'
            },
            {
                title: '我管你',
                artist: '华晨宇',
                album: '专辑4',
                duration: '04:10',
                audioUrl: 'yinyue/M5000046wCIE1uYvcW.mp3',
                coverUrl: 'tu/hcy4.jpg',
                backgroundUrl: 'tu/hcy4.jpg'
            }
        ];
        
        this.init();
    }
    
    init() {
        this.loadSong(this.currentSongIndex);
        this.setupEventListeners();
        this.renderPlaylist();
        this.updateVolume();
        this.songCount.textContent = this.songs.length;
    }
    
    setupEventListeners() {
        // 播放/暂停按钮
        this.playBtn.addEventListener('click', () => this.togglePlay());
        
        // 上一曲/下一曲按钮
        this.prevBtn.addEventListener('click', () => this.prevSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        
        // 音频事件
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleEnded());
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audio.addEventListener('canplay', () => this.updateDuration());
        this.audio.addEventListener('error', (e) => this.handleAudioError(e));
        this.audio.addEventListener('loadeddata', () => console.log('音频数据已加载'));
        this.audio.addEventListener('loadstart', () => console.log('开始加载音频...'));
        
        // 进度条控制
        this.progressBarContainer.addEventListener('click', (e) => this.setProgress(e));
        this.progressBarContainer.addEventListener('mousedown', () => this.isDragging = true);
        document.addEventListener('mousemove', (e) => this.handleDrag(e));
        document.addEventListener('mouseup', () => this.isDragging = false);
        
        // 音量控制
        this.volumeBar.addEventListener('click', (e) => this.setVolume(e));
        this.volumeBar.addEventListener('mousedown', () => this.isVolumeDragging = true);
        document.addEventListener('mousemove', (e) => this.handleVolumeDrag(e));
        document.addEventListener('mouseup', () => this.isVolumeDragging = false);
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        
        // 播放模式控制
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        
        // 专辑封面点击播放/暂停
        this.albumCover.addEventListener('click', () => this.togglePlay());
        
        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    loadSong(index) {
        const song = this.songs[index];
        
        // 更新音频源
        this.audio.src = song.audioUrl;
        
        // 更新UI
        this.currentAlbum.src = song.coverUrl;
        this.currentTitle.textContent = song.title;
        this.currentArtist.textContent = song.artist;
        this.currentAlbumName.textContent = song.album;
        this.currentDuration.textContent = song.duration;
        
        // 更新背景
        this.backgroundImage.src = song.backgroundUrl;
        
        // 更新播放列表选中状态
        this.updatePlaylistActive(index);
        
        // 加载音频并处理事件
        this.audio.load();
        
        // 如果当前正在播放，则继续播放
        if (this.isPlaying) {
            this.play();
        }
    }
    
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    play() {
        // 处理浏览器自动播放限制
        this.audio.play().then(() => {
            this.isPlaying = true;
            this.playBtn.innerHTML = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
            this.albumCover.style.animation = 'rotate 10s linear infinite';
        }).catch(err => {
            console.error('播放失败:', err);
            // 尝试在用户交互后再次播放
            this.handleAutoplayRestriction();
        });
    }
    
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.playBtn.innerHTML = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
        this.albumCover.style.animation = 'none';
    }
    
    prevSong() {
        if (this.isShuffle) {
            // 随机播放模式下，从历史记录中选择或随机选择
            if (this.playHistory.length > 0) {
                this.currentSongIndex = this.playHistory.pop();
            } else {
                this.currentSongIndex = Math.floor(Math.random() * this.songs.length);
            }
        } else {
            this.currentSongIndex--;
            if (this.currentSongIndex < 0) {
                this.currentSongIndex = this.songs.length - 1;
            }
        }
        this.loadSong(this.currentSongIndex);
        this.play();
    }
    
    nextSong() {
        if (this.isShuffle) {
            // 保存当前歌曲到历史记录
            this.playHistory.push(this.currentSongIndex);
            
            // 随机选择下一首，但避免重复
            let nextIndex;
            do {
                nextIndex = Math.floor(Math.random() * this.songs.length);
            } while (nextIndex === this.currentSongIndex && this.songs.length > 1);
            
            this.currentSongIndex = nextIndex;
        } else {
            this.currentSongIndex++;
            if (this.currentSongIndex >= this.songs.length) {
                this.currentSongIndex = 0;
            }
        }
        this.loadSong(this.currentSongIndex);
        this.play();
    }
    
    handleEnded() {
        if (this.repeatMode === 1) {
            // 单曲循环
            this.audio.currentTime = 0;
            this.play();
        } else if (this.repeatMode === 2) {
            // 列表循环
            this.nextSong();
        } else {
            // 不循环，播放下一首
            if (this.currentSongIndex < this.songs.length - 1) {
                this.nextSong();
            } else {
                this.pause();
                this.audio.currentTime = 0;
                this.updateProgress();
            }
        }
    }
    
    updateProgress() {
        if (this.isDragging) return;
        
        const { duration, currentTime } = this.audio;
        const progressPercent = (currentTime / duration) * 100;
        this.progressBar.style.width = `${progressPercent}%`;
        
        this.currentTime.textContent = this.formatTime(currentTime);
    }
    
    updateDuration() {
        const duration = this.audio.duration;
        this.totalTime.textContent = this.formatTime(duration);
        this.currentDuration.textContent = this.formatTime(duration);
        
        // 更新当前歌曲在数组中的时长
        if (this.songs[this.currentSongIndex]) {
            this.songs[this.currentSongIndex].duration = this.formatTime(duration);
            // 更新播放列表中的显示
            this.renderPlaylist();
        }
    }
    
    formatTime(seconds) {
        if (isNaN(seconds)) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    setProgress(e) {
        const width = this.progressBarContainer.clientWidth;
        const clickX = e.offsetX;
        const duration = this.audio.duration;
        const seekTime = (clickX / width) * duration;
        this.audio.currentTime = seekTime;
        this.progressBar.style.width = `${(seekTime / duration) * 100}%`;
    }
    
    handleDrag(e) {
        if (!this.isDragging) return;
        
        const rect = this.progressBarContainer.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = this.progressBarContainer.clientWidth;
        const progressPercent = Math.max(0, Math.min(100, (clickX / width) * 100));
        
        this.progressBar.style.width = `${progressPercent}%`;
        this.currentTime.textContent = this.formatTime((progressPercent / 100) * this.audio.duration);
        
        if (e.type === 'mouseup') {
            const duration = this.audio.duration;
            this.audio.currentTime = (progressPercent / 100) * duration;
            this.isDragging = false;
        }
    }
    
    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        this.shuffleBtn.style.color = this.isShuffle ? '#e60026' : '#aaa';
    }
    
    toggleRepeat() {
        this.repeatMode = (this.repeatMode + 1) % 3;
        
        // 更新按钮样式
        switch (this.repeatMode) {
            case 0:
                this.repeatBtn.style.color = '#aaa';
                break;
            case 1:
                this.repeatBtn.style.color = '#e60026';
                break;
            case 2:
                this.repeatBtn.style.color = '#1db954';
                break;
        }
    }
    
    setVolume(e) {
        const rect = this.volumeBar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = this.volumeBar.clientWidth;
        this.volume = Math.max(0, Math.min(1, clickX / width));
        this.updateVolume();
    }
    
    updateVolume() {
        this.audio.volume = this.volume;
        this.volumeProgress.style.width = `${this.volume * 100}%`;
        
        // 更新音量图标
        if (this.volume === 0) {
            this.volumeBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/></svg>';
        } else if (this.volume < 0.5) {
            this.volumeBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
        } else {
            this.volumeBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
        }
    }
    
    handleVolumeDrag(e) {
        if (!this.isVolumeDragging) return;
        
        const rect = this.volumeBar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = this.volumeBar.clientWidth;
        this.volume = Math.max(0, Math.min(1, clickX / width));
        this.updateVolume();
        
        if (e.type === 'mouseup') {
            this.isVolumeDragging = false;
        }
    }
    
    toggleMute() {
        if (this.audio.volume > 0) {
            this.volume = this.audio.volume;
            this.audio.volume = 0;
            this.volumeProgress.style.width = '0%';
            this.volumeBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/></svg>';
        } else {
            this.audio.volume = this.volume;
            this.volumeProgress.style.width = `${this.volume * 100}%`;
            this.updateVolume();
        }
    }
    
    handleKeyboard(e) {
        switch(e.key) {
            case ' ':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                this.prevSong();
                break;
            case 'ArrowRight':
                this.nextSong();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.volume = Math.min(1, this.volume + 0.1);
                this.updateVolume();
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.volume = Math.max(0, this.volume - 0.1);
                this.updateVolume();
                break;
            case 'm':
            case 'M':
                this.toggleMute();
                break;
            case 's':
            case 'S':
                this.toggleShuffle();
                break;
            case 'r':
            case 'R':
                this.toggleRepeat();
                break;
        }
    }
    
    handleAudioError(e) {
        const error = e.target.error;
        let errorMsg = '';
        
        switch(error.code) {
            case error.MEDIA_ERR_ABORTED:
                errorMsg = '音频加载被中止';
                break;
            case error.MEDIA_ERR_NETWORK:
                errorMsg = '网络错误导致音频加载失败';
                break;
            case error.MEDIA_ERR_DECODE:
                errorMsg = '音频解码失败';
                break;
            case error.MEDIA_ERR_SRC_NOT_SUPPORTED:
                errorMsg = '音频格式不支持或路径错误';
                break;
            default:
                errorMsg = '发生未知音频错误';
        }
        
        console.error('音频错误:', errorMsg, error);
        
        // 显示错误提示
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(230, 0, 38, 0.9);
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 1000;
            font-size: 14px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        `;
        notification.innerHTML = `音频加载失败: ${errorMsg}，请检查音频文件`;
        
        document.body.appendChild(notification);
        
        // 自动移除通知
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
    }
    
    handleAutoplayRestriction() {
        // 添加一个提示，告知用户需要交互才能播放音频
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(230, 0, 38, 0.9);
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 1000;
            font-size: 14px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        `;
        notification.innerHTML = '请点击播放按钮或任意位置继续播放音乐（浏览器限制）';
        
        document.body.appendChild(notification);
        
        // 自动移除通知
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
        
        // 添加全局点击事件监听器，尝试播放
        const tryPlayAgain = () => {
            this.audio.play().then(() => {
                this.isPlaying = true;
                this.playBtn.innerHTML = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
                this.albumCover.style.animation = 'rotate 10s linear infinite';
                
                // 移除事件监听器
                document.removeEventListener('click', tryPlayAgain);
                
                // 移除通知
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }).catch(err => {
                console.log('再次尝试播放失败:', err);
            });
        };
        
        document.addEventListener('click', tryPlayAgain);
    }
    
    renderPlaylist() {
        this.songList.innerHTML = '';
        
        this.songs.forEach((song, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="song-number">${index + 1}</span>
                <div class="song-info">
                    <div class="song-title">${song.title}</div>
                    <div class="song-artist">${song.artist}</div>
                </div>
                <span class="song-duration">${song.duration}</span>
            `;
            
            li.addEventListener('click', () => {
                this.currentSongIndex = index;
                this.loadSong(index);
                this.play();
            });
            
            this.songList.appendChild(li);
        });
        
        this.updatePlaylistActive(this.currentSongIndex);
    }
    
    updatePlaylistActive(index) {
        const items = this.songList.querySelectorAll('li');
        items.forEach((item, i) => {
            item.classList.toggle('active', i === index);
            
            // 更新当前播放歌曲的数字为播放图标
            const songNumber = item.querySelector('.song-number');
            if (i === index && this.isPlaying) {
                songNumber.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#e60026" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
            } else {
                songNumber.textContent = i + 1;
            }
        });
    }
}

// 添加旋转动画
const style = document.createElement('style');
style.textContent = `
    @keyframes rotate {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// 初始化播放器
document.addEventListener('DOMContentLoaded', () => {
    const player = new NeteaseMusicPlayer();
});