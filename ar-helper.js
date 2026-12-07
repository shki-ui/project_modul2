(function () {
    const STORAGE_KEY = 'ar_quest_unlocked_level';
    let modalShown = false;

    // 1. Внедряем стили для камеры и модального окна победы
    const style = document.createElement('style');
    style.textContent = `
        body {
            background: transparent !important;
        }
        body::before {
            background: transparent !important;
        }
        #ar-camera-bg {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            object-fit: cover;
            z-index: -10;
            pointer-events: none;
            background: #000;
        }
        #ar-win-modal {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.72);
            backdrop-filter: blur(6px);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            padding: 20px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        #ar-win-modal.open {
            display: flex;
        }
        .ar-win-card {
            background: #ffffff;
            color: #1f2937;
            border-radius: 24px;
            padding: 28px 24px;
            max-width: 360px;
            width: 100%;
            text-align: center;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
            animation: arPop 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes arPop {
            from { transform: scale(0.85); opacity: 0; }
            to   { transform: scale(1); opacity: 1; }
        }
        .ar-win-emoji {
            font-size: 3.2rem;
            margin-bottom: 8px;
        }
        .ar-win-card h2 {
            margin: 0 0 10px;
            font-size: 1.6rem;
            color: #111827;
        }
        .ar-win-card p {
            margin: 0 0 22px;
            font-size: 1rem;
            color: #4b5563;
            line-height: 1.45;
        }
        .ar-win-btn {
            width: 100%;
            padding: 14px 20px;
            border: none;
            border-radius: 14px;
            font-size: 1.05rem;
            font-weight: 700;
            cursor: pointer;
            margin-bottom: 10px;
            background: linear-gradient(135deg, #ff6b00, #ff2e63);
            color: #fff;
            box-shadow: 0 6px 16px rgba(255, 46, 99, 0.35);
        }
        .ar-win-btn-secondary {
            width: 100%;
            padding: 12px 20px;
            border: 2px solid #e5e7eb;
            border-radius: 14px;
            font-size: 0.95rem;
            font-weight: 600;
            cursor: pointer;
            background: #f9fafb;
            color: #374151;
        }
    `;
    document.head.appendChild(style);

    // 2. Запускаем заднюю камеру на фон
    function initCameraBackground() {
        const video = document.createElement('video');
        video.id = 'ar-camera-bg';
        video.autoplay = true;
        video.playsInline = true;
        video.muted = true;
        document.body.prepend(video);

        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' } },
                audio: false
            })
            .then(stream => {
                video.srcObject = stream;
            })
            .catch(err => {
                console.warn('Камера недоступна:', err);
            });
        }
    }

    // 3. Создаём модальное окно победы
    function createWinModal() {
        const modal = document.createElement('div');
        modal.id = 'ar-win-modal';
        modal.innerHTML = `
            <div class="ar-win-card">
                <div class="ar-win-emoji">🏆</div>
                <h2>Победа!</h2>
                <p id="ar-win-text">Уровень пройден! Следующая картинка разблокирована.</p>
                <button class="ar-win-btn" id="ar-next-btn">К сканеру →</button>
                <button class="ar-win-btn-secondary" id="ar-close-btn">Остаться в игре</button>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('ar-next-btn').addEventListener('click', () => {
            window.location.href = '../../index.html';
        });

        document.getElementById('ar-close-btn').addEventListener('click', () => {
            modal.classList.remove('open');
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initCameraBackground();
        createWinModal();
    });

    // 4. Глобальная функция для вызова при победе
    window.ARQuest = {
        win: function (gameIndex, message) {
            if (modalShown) return;
            modalShown = true;

            const currentUnlocked = parseInt(localStorage.getItem(STORAGE_KEY), 10) || 0;
            if (gameIndex + 1 > currentUnlocked) {
                localStorage.setItem(STORAGE_KEY, gameIndex + 1);
            }

            const textEl = document.getElementById('ar-win-text');
            if (textEl && message) {
                textEl.textContent = message;
            }

            const modal = document.getElementById('ar-win-modal');
            if (modal) {
                modal.classList.add('open');
            }
        },
        resetModal: function () {
            modalShown = false;
        }
    };
})();