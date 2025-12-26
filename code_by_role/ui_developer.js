/**
 * Файл: UI Developer Code
 * 
 * Этот файл содержит весь код, отвечающий за пользовательский интерфейс и взаимодействие с пользователем.
 * Включает в себя навигацию между страницами, обработку событий, валидацию ввода и обновление визуализации.
 */

// Управление страницами
let currentPage = 0;
const totalPages = 3;
const pages = document.querySelectorAll('.page');
const navDots = document.querySelectorAll('.nav-dot');

/**
 * Функция отображения определенной страницы прокруткой к ней
 * @param {number} pageIndex - Индекс страницы для отображения
 */
function showPage(pageIndex) {
    if (pageIndex < 0 || pageIndex >= totalPages) return;

    // Обновить текущую страницу
    currentPage = pageIndex;

    // Рассчитать позицию прокрутки для страницы
    const windowHeight = window.innerHeight;
    const scrollPosition = pageIndex * windowHeight;

    // Прокрутить к странице с плавным поведением
    window.scrollTo({
        top: scrollPosition,
        behavior: 'smooth'
    });

    // Обновить точки навигации
    navDots.forEach((dot, index) => {
        if (index === pageIndex) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

// Функции навигации
/**
 * Функция перехода к следующей странице
 */
function goToNextPage() {
    if (currentPage < totalPages - 1) {
        currentPage = currentPage + 1;
        showPage(currentPage);
    }
}

/**
 * Функция перехода к предыдущей странице
 */
function goToPrevPage() {
    if (currentPage > 0) {
        currentPage = currentPage - 1;
        showPage(currentPage);
    }
}

// Обработчики событий для точек навигации
navDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        showPage(index);
    });
});

// Навигация колесом мыши для перелистывания страниц
let isScrolling = false;
let lastScrollTime = 0;

document.addEventListener('wheel', (e) => {
    e.preventDefault(); // Предотвратить обычную прокрутку
    const now = Date.now();

    // Разрешить навигацию только каждые 800мс для предотвращения множественных срабатываний
    if (now - lastScrollTime < 800 || isScrolling) {
        return;
    }

    isScrolling = true;
    lastScrollTime = now;

    if (e.deltaY > 0) {
        // Прокрутка вниз - переход к следующей странице
        goToNextPage();
    } else if (e.deltaY < 0) {
        // Прокрутка вверх - переход к предыдущей странице
        goToPrevPage();
    }

    // Сбросить флаг прокрутки после задержки
    setTimeout(() => {
        isScrolling = false;
    }, 800); // Соответствует продолжительности прокрутки
}, { passive: false });

// Свайп для мобильных устройств
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', e => {
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', e => {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

/**
 * Функция обработки свайпа
 */
function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Свайп вверх - переход к следующей странице
            goToNextPage();
        } else {
            // Свайп вниз - переход к предыдущей странице
            goToPrevPage();
        }
    }
}

// Инициализация UI
showPage(0); // Начать с первой страницы

// Обработчики событий
/**
 * Обработчик события для кнопки инициализации ОЗУ
 */
document.getElementById('initBtn').addEventListener('click', () => {
    if (isTesting) return; // Не разрешать действие во время тестирования

    ram = new DigitalTwinRAM(Math.min(parseInt(memorySizeInput.value), 256));
    ram.reset(); // Сброс в начальное состояние
    updateVisualization();
    testLog.textContent = 'RAM инициализирован заново.';
});

/**
 * Обработчик события для кнопки заполнения нулями
 */
document.getElementById('fillZeroBtn').addEventListener('click', () => {
    if (isTesting) return; // Не разрешать действие во время тестирования

    const memorySize = Math.min(parseInt(memorySizeInput.value), 256);
    ram.fill(0, 0, memorySize - 1);
    updateVisualization();
    testLog.textContent = 'Память заполнена нулями.';
});

/**
 * Обработчик события для кнопки заполнения единицами
 */
document.getElementById('fillOneBtn').addEventListener('click', () => {
    if (isTesting) return; // Не разрешать действие во время тестирования

    const memorySize = Math.min(parseInt(memorySizeInput.value), 256);
    ram.fill(1, 0, memorySize - 1);
    updateVisualization();
    testLog.textContent = 'Память заполнена единицами.';
});

/**
 * Обработчик события для кнопки тестирования (March C-)
 */
document.getElementById('testBtn').addEventListener('click', async () => {
    // Установить состояние тестирования
    isTesting = true;

    // Отключить все кнопки во время теста
    const buttons = document.querySelectorAll('#initBtn, #fillZeroBtn, #fillOneBtn, #testBtn, #failBtn');
    const inputs = document.querySelectorAll('#memorySize, #startAddr, #endAddr');

    // Добавить класс disabled ко всем кнопкам
    buttons.forEach(btn => {
        btn.classList.add('disabled');
    });

    // Отключить все поля ввода
    inputs.forEach(input => {
        input.disabled = true;
    });

    try {
        testLog.textContent = 'Тест March C- начат...';

        // Очистить предыдущий лог теста
        ram.testLog = [];

        // Запустить тест March C-
        const result = await ram.marchCTest();

        // Отобразить результаты
        testLog.innerHTML = `Результаты теста March C-:\n` +
                           `Пройден: ${result.passed ? 'ДА' : 'НЕТ'}\n` +
                           `Ошибок: ${result.errorCount}\n` +
                           `Время: ${result.duration} мс\n\n` +
                           'Шаги теста:\n' +
                           result.testSteps.map((step, idx) =>
                               `${idx + 1}. [${step.type.toUpperCase()}] ${step.description}`
                           ).join('\n');
    } catch (error) {
        testLog.textContent = `Ошибка во время теста: ${error.message}`;
    } finally {
        // Включить все кнопки
        buttons.forEach(btn => {
            btn.classList.remove('disabled');
        });

        // Включить все поля ввода
        inputs.forEach(input => {
            input.disabled = false;
        });

        // Сбросить состояние тестирования
        isTesting = false;

        updateVisualization();
    }
});

/**
 * Обработчик события для кнопки симуляции ошибки
 */
document.getElementById('failBtn').addEventListener('click', () => {
    if (isTesting) return; // Не разрешать действие во время тестирования

    // Сгенерировать случайный адрес для симуляции сбоя
    const memorySize = Math.min(parseInt(memorySizeInput.value), 256);
    const randomAddr = Math.floor(Math.random() * memorySize);
    const randomBit = Math.floor(Math.random() * 8); // 0-7
    const randomStuckAt = Math.floor(Math.random() * 2); // 0 или 1

    ram.simulateStuckBitFailure(randomAddr, randomBit, randomStuckAt);

    // Обновить визуализацию для отображения сбоя
    updateVisualization();

    // Добавить анимацию к неисправной ячейке
    const failedCells = document.querySelectorAll(`.memory-cell[data-addr="${randomAddr}"]`);
    failedCells.forEach(cell => {
        cell.classList.add('failure-animation');

        // Удалить анимацию через 5 секунд
        setTimeout(() => {
            cell.classList.remove('failure-animation');
        }, 5000);
    });

    testLog.innerHTML = `Симуляция ошибки залипшего бита по адресу 0x${randomAddr.toString(16)}\n` +
                       `Бит ${randomBit} застрял в состоянии ${randomStuckAt}\n` +
                       `Ячейка мигает для обозначения сбоя`;
});

/**
 * Функция валидации и форматирования числовых полей ввода для обеспечения только положительных целых чисел
 * @param {HTMLElement} inputElement - Элемент поля ввода
 * @param {number} defaultValue - Значение по умолчанию
 * @param {number} maxValue - Максимальное значение
 * @returns {number} - Проверенное значение
 */
function validatePositiveInteger(inputElement, defaultValue, maxValue = Infinity) {
    let value = parseInt(inputElement.value);
    if (isNaN(value) || value < 1 || inputElement.value.trim() === '') {
        value = defaultValue;
        inputElement.value = defaultValue;
    } else if (value > maxValue) {
        value = maxValue;
        inputElement.value = maxValue;
    }
    return value;
}

/**
 * Функция валидации ввода для обеспечения только положительных целых чисел в пределах ограничений
 * @param {HTMLElement} inputElement - Элемент поля ввода
 * @param {number} maxValue - Максимальное значение
 */
function validateInput(inputElement, maxValue) {
    inputElement.addEventListener('input', function(e) {
        // Удалить все нецифровые символы
        let value = e.target.value;
        value = value.replace(/[^0-9]/g, '');

        // Обновить значение ввода
        e.target.value = value;

        // Если значение превышает максимум, ограничить его
        const numValue = parseInt(value) || 0;
        if (numValue > maxValue) {
            e.target.value = maxValue;
        }
    });

    // Предотвратить ввод нецифровых символов с клавиатуры
    inputElement.addEventListener('keypress', function(e) {
        // Разрешить: backspace, delete, tab, escape, enter и числа
        if ([46, 8, 9, 27, 13].indexOf(e.keyCode) !== -1 ||
            // Разрешить: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
            (e.keyCode === 65 && e.ctrlKey === true) ||
            (e.keyCode === 67 && e.ctrlKey === true) ||
            (e.keyCode === 86 && e.ctrlKey === true) ||
            (e.keyCode === 88 && e.ctrlKey === true)) {
            return;
        }
        // Убедиться, что это число, и остановить нажатие клавиши
        if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
            e.preventDefault();
        }
    });

    // Предотвратить вставку нецифровых значений
    inputElement.addEventListener('paste', function(e) {
        e.preventDefault();
        const paste = (e.clipboardData || window.clipboardData).getData('text');
        const numericValue = paste.replace(/[^0-9]/g, '');
        if (numericValue) {
            const maxValue = parseInt(this.max) || 256; // По умолчанию 256, если максимум не указан
            const limitedValue = Math.min(parseInt(numericValue) || 0, maxValue);
            this.value = limitedValue;
        }
    });

    // Проверить при потере фокуса, чтобы убедиться, что окончательное значение в пределах границ
    inputElement.addEventListener('blur', function() {
        let value = parseInt(this.value);
        if (isNaN(value) || value < 0) {
            value = 0;
        }
        if (value > maxValue) {
            value = maxValue;
        }
        this.value = value;
    });
}

// Обновить визуализацию при изменении элементов управления
// Применить проверку к полям ввода с правильными ограничениями
validateInput(memorySizeInput, 256);  // Максимум 256 для размера памяти
validateInput(startAddrInput, 255);   // Максимум 255 для адресов
validateInput(endAddrInput, 255);     // Максимум 255 для адресов

/**
 * Обработчик изменения размера памяти
 */
memorySizeInput.addEventListener('change', () => {
    if (isTesting) return; // Не разрешать изменения во время тестирования

    const validatedSize = validatePositiveInteger(memorySizeInput, 256, 256);
    memorySizeInput.value = validatedSize;

    // Переинициализировать RAM с новым размером
    ram = new DigitalTwinRAM(validatedSize);

    updateVisualization();
});

/**
 * Обработчик изменения начального адреса
 */
startAddrInput.addEventListener('change', () => {
    if (isTesting) return; // Не разрешать изменения во время тестирования

    const validatedAddr = validatePositiveInteger(startAddrInput, 0, 255);
    startAddrInput.value = validatedAddr;
    updateVisualization();
});

/**
 * Обработчик изменения конечного адреса
 */
endAddrInput.addEventListener('change', () => {
    if (isTesting) return; // Не разрешать изменения во время тестирования

    const validatedAddr = validatePositiveInteger(endAddrInput, 127, 255);
    endAddrInput.value = validatedAddr;
    updateVisualization();
});