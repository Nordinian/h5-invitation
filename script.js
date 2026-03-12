// H5邀请函交互逻辑 - 微信浏览器优化版
document.addEventListener('DOMContentLoaded', function() {
    const page1 = document.getElementById('page1');
    const page2 = document.getElementById('page2');
    const musicControl = document.getElementById('musicControl');
    const bgMusic = document.getElementById('bgMusic');
    const dots = document.querySelectorAll('.dot');

    let currentPage = 1;
    let isPlaying = false;
    let touchStartY = 0;
    let touchEndY = 0;
    let musicInitialized = false;

    // 页面切换函数
    function goToPage(pageNum) {
        if (pageNum === 1) {
            page1.classList.add('active');
            page2.classList.remove('active');
            dots[0].classList.add('active');
            dots[1].classList.remove('active');
        } else {
            page1.classList.remove('active');
            page2.classList.add('active');
            dots[0].classList.remove('active');
            dots[1].classList.add('active');
        }
        currentPage = pageNum;
    }

    // 音乐控制
    function toggleMusic() {
        if (isPlaying) {
            bgMusic.pause();
            musicControl.classList.remove('playing');
            isPlaying = false;
        } else {
            playMusic();
        }
    }

    function playMusic() {
        // 设置音量为50%，更柔和
        bgMusic.volume = 0.5;

        var playPromise = bgMusic.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                isPlaying = true;
                musicControl.classList.add('playing');
                console.log('音乐播放成功');
            }).catch(e => {
                console.log('音乐播放被阻止:', e);
                isPlaying = false;
                musicControl.classList.remove('playing');
            });
        }
    }

    musicControl.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMusic();
    });

    // 微信浏览器音乐自动播放解决方案
    function initAutoPlay() {
        if (musicInitialized) return;

        // 尝试播放
        playMusic();

        // 微信JSBridge准备就绪后再次尝试
        if (typeof WeixinJSBridge !== 'undefined') {
            WeixinJSBridge.invoke('getNetworkType', {}, function() {
                playMusic();
            });
        }
    }

    // 监听WeixinJSBridgeReady事件
    if (typeof WeixinJSBridge !== 'undefined') {
        initAutoPlay();
    } else {
        document.addEventListener('WeixinJSBridgeReady', initAutoPlay, false);
    }

    // 首次用户交互时播放（解决浏览器自动播放限制）
    function handleFirstInteraction(e) {
        if (!isPlaying && !musicInitialized) {
            playMusic();
            musicInitialized = true;
        }

        // 移除所有交互监听（只执行一次）
        document.removeEventListener('touchstart', handleFirstInteraction);
        document.removeEventListener('touchend', handleFirstInteraction);
        document.removeEventListener('click', handleFirstInteraction);
    }

    document.addEventListener('touchstart', handleFirstInteraction, { passive: true });
    document.addEventListener('touchend', handleFirstInteraction, { passive: true });
    document.addEventListener('click', handleFirstInteraction);

    // 页面加载后延迟尝试播放
    setTimeout(function() {
        if (!isPlaying) {
            playMusic();
        }
    }, 1000);

    // 触摸滑动事件
    document.addEventListener('touchstart', function(e) {
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    document.addEventListener('touchend', function(e) {
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }, { passive: true });

    // 鼠标滚轮事件（PC端）
    let wheelTimeout;
    document.addEventListener('wheel', function(e) {
        clearTimeout(wheelTimeout);
        wheelTimeout = setTimeout(() => {
            if (e.deltaY > 0 && currentPage === 1) {
                goToPage(2);
            } else if (e.deltaY < 0 && currentPage === 2) {
                goToPage(1);
            }
        }, 50);
    }, { passive: true });

    // 键盘事件（PC端）
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowDown' && currentPage === 1) {
            goToPage(2);
        } else if (e.key === 'ArrowUp' && currentPage === 2) {
            goToPage(1);
        }
    });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartY - touchEndY;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0 && currentPage === 1) {
                // 向上滑动，切换到第二页
                goToPage(2);
            } else if (diff < 0 && currentPage === 2) {
                // 向下滑动，切换到第一页
                goToPage(1);
            }
        }
    }

    // 点击页面指示器切换页面
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToPage(index + 1);
        });
    });

    // 防止图片拖拽
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('dragstart', e => e.preventDefault());
    });

    // 防止页面滚动回弹（iOS）
    document.body.addEventListener('touchmove', function(e) {
        e.preventDefault();
    }, { passive: false });

    console.log('H5邀请函已加载完成');
});
