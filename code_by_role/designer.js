/**
 * Файл: Designer Code
 * 
 * Этот файл содержит весь код, отвечающий за визуальное оформление, анимации и стили.
 * Включает в себя функции для создания анимированных частиц, обновления цветов и стилей ячеек памяти,
 * а также визуальные эффекты подсветки.
 */

// Функция обновления визуализации памяти
function updateVisualization() {
    // Обновляем только если мы на странице визуализации
    if (currentPage !== 1) return;

    const memorySize = Math.min(parseInt(memorySizeInput.value), 256);
    const startAddr = Math.min(parseInt(startAddrInput.value) || 0, 255);
    const endAddr = Math.min(parseInt(endAddrInput.value) || (memorySize - 1), 255); // Используем полный размер памяти, если не указан конечный адрес

    // Убедиться, что конечный адрес не превышает размер памяти
    const displayEndAddr = Math.min(endAddr, memorySize - 1, 255);

    // Рассчитать количество ячеек для отображения
    const numCells = displayEndAddr - startAddr + 1;

    // Определить количество строк на основе количества ячеек
    let numRows;
    if (numCells >= 128) {
        numRows = 8;
    } else if (numCells >= 32) {
        numRows = 4;
    } else if (numCells >= 9) {
        numRows = 2;
    } else {
        numRows = 1;
    }

    // Рассчитать количество столбцов на основе количества ячеек и строк
    const numCols = Math.ceil(numCells / numRows);

    // Обновить макет сетки на основе рассчитанного количества строк и столбцов
    memoryGrid.style.gridTemplateColumns = `repeat(${numCols}, 1fr)`;
    memoryGrid.style.gridAutoRows = `minmax(45px, auto)`;

    // Проверить, нужно ли перестроить сетку или просто обновить существующие ячейки
    const existingCells = memoryGrid.querySelectorAll('.memory-cell');
    const requiredCells = displayEndAddr - startAddr + 1;

    if (existingCells.length !== requiredCells) {
        // Если количество ячеек изменилось, перестроить сетку
        memoryGrid.innerHTML = '';

        for (let i = startAddr; i <= displayEndAddr; i++) {
            const addr = i;
            const cell = document.createElement('div');
            cell.className = 'memory-cell';
            cell.setAttribute('data-addr', addr);

            // Установить содержимое и класс ячейки на основе значения
            const value = ram.read(addr);
            cell.textContent = value.toString(16).toUpperCase().padStart(2, '0');

            // Проверить, есть ли у этого адреса сбой залипшего бита
            let errorInfo = '';
            if (ram.stuckBits) {
                for (const [addrBitKey, stuckAt] of Object.entries(ram.stuckBits)) {
                    const [storedAddr, bitPos] = addrBitKey.split(':').map(Number);
                    if (storedAddr === addr) {
                        errorInfo = `\nError: Stuck bit ${bitPos}, stuck at ${stuckAt}`;
                        break;
                    }
                }
            }

            // Добавить информацию об адресе и ошибке в атрибут data-tooltip для стилизованной всплывающей подсказки
            let tooltipText = `Адрес: 0x${addr.toString(16).padStart(2, '0')}`;
            if (errorInfo) {
                tooltipText += `\nОшибка: ${errorInfo.replace('Error: ', '').replace('Stuck bit', 'Залипший бит').replace('stuck at', 'застрял в состоянии')}`;
            }
            cell.setAttribute('data-tooltip', tooltipText);

            // Проверить, есть ли у этого адреса сбой залипшего бита
            let hasError = false;
            if (ram.stuckBits) {
                for (const [addrBitKey, stuckAt] of Object.entries(ram.stuckBits)) {
                    const [storedAddr, bitPos] = addrBitKey.split(':').map(Number);
                    if (storedAddr === addr) {
                        hasError = true;
                        break;
                    }
                }
            }

            // Применить цвет на основе значения
            if (hasError) {
                cell.classList.add('value-error');
            } else if (value === 0) {
                cell.classList.add('value-0');
            } else if (value === 1) {
                cell.classList.add('value-1');
            } else if (value === 255) {
                cell.classList.add('value-255');
            } else {
                // Для других значений создать градиент на основе значения
                const intensity = Math.floor(255 * value / 255);
                cell.style.backgroundColor = `rgb(${Math.floor(50 + intensity/3)}, ${Math.floor(50 + intensity/2)}, ${Math.floor(100 + intensity/2)})`;
                cell.style.color = '#fff';
            }

            memoryGrid.appendChild(cell);
        }
    } else {
        // Если количество ячеек одинаково, просто обновить значения существующих ячеек
        for (let i = 0; i < existingCells.length; i++) {
            const addr = startAddr + i;
            const cell = existingCells[i];
            const value = ram.read(addr);

            // Обновить содержимое ячейки
            cell.textContent = value.toString(16).toUpperCase().padStart(2, '0');

            // Проверить, есть ли у этого адреса сбой залипшего бита
            let errorInfo = '';
            if (ram.stuckBits) {
                for (const [addrBitKey, stuckAt] of Object.entries(ram.stuckBits)) {
                    const [storedAddr, bitPos] = addrBitKey.split(':').map(Number);
                    if (storedAddr === addr) {
                        errorInfo = `\nError: Stuck bit ${bitPos}, stuck at ${stuckAt}`;
                        break;
                    }
                }
            }

            // Обновить информацию об адресе и ошибке в атрибуте data-tooltip
            let tooltipText = `Адрес: 0x${addr.toString(16).padStart(2, '0')}`;
            if (errorInfo) {
                tooltipText += `\nОшибка: ${errorInfo.replace('Error: ', '').replace('Stuck bit', 'Залипший бит').replace('stuck at', 'застрял в состоянии')}`;
            }
            cell.setAttribute('data-tooltip', tooltipText);

            // Проверить, есть ли у этого адреса сбой залипшего бита
            let hasError = false;
            if (ram.stuckBits) {
                for (const [addrBitKey, stuckAt] of Object.entries(ram.stuckBits)) {
                    const [storedAddr, bitPos] = addrBitKey.split(':').map(Number);
                    if (storedAddr === addr) {
                        hasError = true;
                        break;
                    }
                }
            }

            // Сначала удалить все классы значений
            cell.classList.remove('value-0', 'value-1', 'value-255', 'value-error');

            // Применить цвет на основе значения
            if (hasError) {
                cell.classList.add('value-error');
            } else if (value === 0) {
                cell.classList.add('value-0');
            } else if (value === 1) {
                cell.classList.add('value-1');
            } else if (value === 255) {
                cell.classList.add('value-255');
            } else {
                // Для других значений создать градиент на основе значения
                const intensity = Math.floor(255 * value / 255);
                cell.style.backgroundColor = `rgb(${Math.floor(50 + intensity/3)}, ${Math.floor(50 + intensity/2)}, ${Math.floor(100 + intensity/2)})`;
                cell.style.color = '#fff';
            }
        }
    }

    // Сделать ячейки квадратными после их добавления или обновления в сетке
    setTimeout(() => {
        const cells = memoryGrid.querySelectorAll('.memory-cell');
        cells.forEach(cell => {
            // Получить вычисленную ширину ячейки
            const computedStyle = window.getComputedStyle(cell);
            const width = parseFloat(computedStyle.width);
            // Установить высоту равной ширине, чтобы сделать квадрат
            cell.style.height = `${width}px`;
        });
    }, 0);

    // Обновить панель статуса
    const status = ram.getStatus();
    statusPanel.innerHTML = `
        <div class="status-text">
            <span class="status-indicator ${status.status === 'tested' && status.errorCount > 0 ? 'status-inactive' : 'status-active'}"></span>
            Статус: ${status.status} |
            Размер: ${status.size} байт |
            Время: ${new Date(status.timestamp).toLocaleTimeString()} |
            Ошибок в логе: ${status.errorCount}
        </div>
    `;

    // Обновить класс панели статуса на основе статуса
    statusPanel.className = 'status-panel';
    if (status.status === 'tested') {
        statusPanel.classList.add(status.errorCount > 0 ? 'status-error' : 'status-ok');
    }
}

/**
 * Функция подсветки ячейки во время алгоритма March C-
 * @param {number} address - Адрес ячейки для подсветки
 * @param {string} state - Состояние подсветки ('processing', 'processed', 'testing', 'tested')
 */
function highlightCell(address, state) {
  // Подсвечиваем только если мы на странице визуализации
  if (currentPage !== 1) return;

  const cell = document.querySelector(`.memory-cell[data-addr="${address}"]`);
  if (cell) {
    // Удалить все существующие классы подсветки
    cell.classList.remove('processing', 'processed', 'testing', 'tested');

    // Добавить новый класс подсветки, если он предоставлен
    if (state === 'processing') {
      cell.classList.add('processing');
    } else if (state === 'processed') {
      cell.classList.add('processed');
    } else if (state === 'testing') {
      cell.classList.add('testing');
    } else if (state === 'tested') {
      cell.classList.add('tested');
    }
  }
}

/**
 * Функция очистки всех подсветок ячеек
 */
function clearHighlights() {
  // Очищаем только если мы на странице визуализации
  if (currentPage !== 1) return;

  const cells = document.querySelectorAll('.memory-cell.processing, .memory-cell.processed, .memory-cell.testing, .memory-cell.tested');
  cells.forEach(cell => {
    cell.classList.remove('processing', 'processed', 'testing', 'tested');
  });
}

/**
 * Функция создания плавающих частиц
 * @param {string} containerId - ID контейнера для частиц
 * @param {number} count - Количество частиц
 */
function createParticles(containerId, count) {
    const particlesContainer = document.getElementById(containerId);

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        // Случайная позиция
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        particle.style.left = `${posX}%`;
        particle.style.top = `${posY}%`;

        // Случайный размер
        const size = Math.random() * 3 + 1;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        // Случайная продолжительность анимации
        const duration = Math.random() * 10 + 5;
        particle.style.animationDuration = `${duration}s`;

        // Случайная задержка
        const delay = Math.random() * 5;
        particle.style.animationDelay = `${delay}s`;

        particlesContainer.appendChild(particle);
    }
}

// Инициализировать частицы при загрузке страницы
window.addEventListener('load', () => {
    createParticles('intro-particles', 30);
    createParticles('controls-particles', 50);
    createParticles('logs-particles', 20);
});