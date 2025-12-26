/**
 * Файл: Tester Code
 * 
 * Этот файл содержит весь код, отвечающий за тестирование и обнаружение ошибок.
 * Включает в себя реализацию алгоритма March C-, логику тестирования,
 * функции логирования ошибок и анализа результатов тестирования.
 */

/**
 * Алгоритм тестирования памяти March C-
 * Реализует классический алгоритм March C-, который включает:
 * 1. ↑(w0): Инициализация всей памяти нулями (восходящий проход)
 * 2. ↑(r0,w1,r1): Восходящий проход - чтение 0, запись 1, чтение 1
 * 3. ↓(r1,w0,r0): Нисходящий проход - чтение 1, запись 0, чтение 0
 * 4. ↓(r0,w1,r1): Нисходящий проход - чтение 0, запись 1, чтение 1
 * 5. ↑(r1,w0,r0): Восходящий проход - чтение 1, запись 0, чтение 0 (финальный)
 * @returns {Promise<Object>} - Результат тестирования
 */
async function marchCTest() {
  console.log('Starting March C- memory test...');
  this.status = 'testing';
  this.testLog = []; // Очистка предыдущего лога теста

  let errorCount = 0;
  const startTime = Date.now();

  // Уведомление о начале теста
  this.logTestStep('Starting March C- test sequence');

  // Шаг 1: ↑(w0) - Запись 0 во все ячейки (инициализация)
  this.logTestStep('Step 1: Writing 0 to all cells (↑w0)');
  this.fill(0);
  updateVisualization();  // Немедленное обновление дисплея

  // Добавление задержки для визуализации инициализации
  await new Promise(resolve => setTimeout(resolve, 500));

  // Шаг 2: ↑(r0,w1,r1) - Восходящий проход: чтение 0, запись 1, чтение 1
  this.logTestStep('Step 2: Ascending pass (↑r0,w1,r1)');
  for (let addr = 0; addr < this.size; addr++) {
    // Подсветка текущей обрабатываемой ячейки оранжевым цветом на 100мс
    highlightCell(addr, 'testing');

    // Краткая пауза для отображения подсветки
    await new Promise(resolve => setTimeout(resolve, 100));

    // Чтение 0 (должно быть 0 из шага 1)
    const val1 = this.read(addr);
    if (val1 !== 0) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 0, получено ${val1}`);
      errorCount++;
    }

    // Запись 1
    this.write(addr, 1);

    // Обновление визуализации для отображения записи
    updateVisualization();

    // Чтение 1
    const val2 = this.read(addr);
    if (val2 !== 1) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 1, получено ${val2}`);
      errorCount++;
    }

    // Удаление подсветки после обработки
    highlightCell(addr, 'tested');

    // Добавление задержки для визуализации каждой операции
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  // Шаг 3: ↓(r1,w0,r0) - Нисходящий проход: чтение 1, запись 0, чтение 0
  this.logTestStep('Step 3: Descending pass (↓r1,w0,r0)');
  for (let addr = this.size - 1; addr >= 0; addr--) {
    // Подсветка текущей обрабатываемой ячейки оранжевым цветом на 100мс
    highlightCell(addr, 'testing');

    // Краткая пауза для отображения подсветки
    await new Promise(resolve => setTimeout(resolve, 100));

    // Чтение 1 (должно быть 1 из шага 2)
    const val1 = this.read(addr);
    if (val1 !== 1) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 1, получено ${val1}`);
      errorCount++;
    }

    // Запись 0
    this.write(addr, 0);

    // Обновление визуализации для отображения записи
    updateVisualization();

    // Чтение 0
    const val2 = this.read(addr);
    if (val2 !== 0) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 0, получено ${val2}`);
      errorCount++;
    }

    // Удаление подсветки после обработки
    highlightCell(addr, 'tested');

    // Добавление задержки для визуализации каждой операции
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  // Шаг 4: ↓(r0,w1,r1) - Нисходящий проход: чтение 0, запись 1, чтение 1
  this.logTestStep('Step 4: Descending pass (↓r0,w1,r1)');
  for (let addr = this.size - 1; addr >= 0; addr--) {
    // Подсветка текущей обрабатываемой ячейки оранжевым цветом на 100мс
    highlightCell(addr, 'testing');

    // Краткая пауза для отображения подсветки
    await new Promise(resolve => setTimeout(resolve, 100));

    // Чтение 0 (должно быть 0 из шага 3)
    const val1 = this.read(addr);
    if (val1 !== 0) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 0, получено ${val1}`);
      errorCount++;
    }

    // Запись 1
    this.write(addr, 1);

    // Обновление визуализации для отображения записи
    updateVisualization();

    // Чтение 1
    const val2 = this.read(addr);
    if (val2 !== 1) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 1, получено ${val2}`);
      errorCount++;
    }

    // Удаление подсветки после обработки
    highlightCell(addr, 'tested');

    // Добавление задержки для визуализации каждой операции
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  // Шаг 5: ↑(r1,w0,r0) - Восходящий проход: чтение 1, запись 0, чтение 0 (финальный)
  this.logTestStep('Step 5: Ascending pass (↑r1,w0,r0) - Final verification');
  for (let addr = 0; addr < this.size; addr++) {
    // Подсветка текущей обрабатываемой ячейки оранжевым цветом на 100мс
    highlightCell(addr, 'testing');

    // Краткая пауза для отображения подсветки
    await new Promise(resolve => setTimeout(resolve, 100));

    // Чтение 1 (должно быть 1 из шага 4)
    const val1 = this.read(addr);
    if (val1 !== 1) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 1, получено ${val1}`);
      errorCount++;
    }

    // Запись 0
    this.write(addr, 0);

    // Обновление визуализации для отображения записи
    updateVisualization();

    // Чтение 0
    const val2 = this.read(addr);
    if (val2 !== 0) {
      this.logError(`Ошибка по адресу 0x${addr.toString(16)}: Ожидалось 0, получено ${val2}`);
      errorCount++;
    }

    // Удаление подсветки после обработки
    highlightCell(addr, 'tested');

    // Добавление задержки для визуализации каждой операции
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  // Очистка всех подсветок после завершения теста
  clearHighlights();

  // Тест завершен
  const endTime = Date.now();
  this.status = 'tested';
  this.timestamp = Date.now();

  const result = {
    passed: errorCount === 0,
    errorCount: errorCount,
    duration: endTime - startTime,
    testSteps: [...this.testLog]
  };

  console.log(`March C- test completed in ${result.duration}ms`);
  console.log(`Errors found: ${result.errorCount}`);
  console.log(`Test passed: ${result.passed ? 'YES' : 'NO'}`);

  return result;
}

/**
 * Логирование шага теста
 * @param {string} stepDescription - Описание шага теста
 */
function logTestStep(stepDescription) {
  this.testLog.push({
    type: 'step',
    description: stepDescription,
    timestamp: Date.now()
  });
}

/**
 * Логирование ошибки во время теста
 * @param {string} errorDescription - Описание ошибки
 */
function logError(errorDescription) {
  this.testLog.push({
    type: 'error',
    description: errorDescription,
    timestamp: Date.now()
  });
}

/**
 * Получение текущего статуса цифрового двойника
 * @returns {Object} - Объект с информацией о статусе
 */
function getStatus() {
  return {
    status: this.status,
    size: this.size,
    timestamp: this.timestamp,
    errorCount: this.testLog.filter(log => log.type === 'error').length
  };
}

/**
 * Симуляция сбоя памяти по определенному адресу
 * @param {number} address - Адрес для симуляции сбоя
 * @param {number} failureValue - Значение сбоя
 */
function simulateFailure(address, failureValue) {
  if (address >= 0 && address < this.size) {
    // Изменение значения непосредственно в памяти для симуляции аппаратного сбоя
    this.memory[address] = failureValue & 0xFF;
    console.log(`Симуляция сбоя по адресу 0x${address.toString(16)}, значение установлено в 0x${(failureValue & 0xFF).toString(16)}`);
  } else {
    throw new Error(`Адрес ${address} вне диапазона для симуляции сбоя`);
  }
}

/**
 * Симуляция сбоя залипшего бита (более реалистичная симуляция сбоя)
 * Это заставит бит постоянно залипать в состоянии 0 или 1 независимо от записи
 * @param {number} address - Адрес для симуляции сбоя
 * @param {number} bitPosition - Позиция бита (0-7)
 * @param {number} stuckAt - Значение, в котором залипает бит (0 или 1)
 */
function simulateStuckBitFailure(address, bitPosition, stuckAt) {
  if (address >= 0 && address < this.size) {
    if (bitPosition < 0 || bitPosition > 7) {
      throw new Error(`Позиция бита ${bitPosition} недействительна (должна быть 0-7)`);
    }
    if (stuckAt !== 0 && stuckAt !== 1) {
      throw new Error(`Значение залипания должно быть 0 или 1`);
    }

    // Сохранение информации о залипшем бите для последующей проверки во время операций чтения/записи
    if (!this.stuckBits) {
      this.stuckBits = {};
    }
    const addrKey = `${address}:${bitPosition}`;
    this.stuckBits[addrKey] = stuckAt;

    console.log(`Симуляция залипшего бита по адресу 0x${address.toString(16)}, бит ${bitPosition}, застрял в состоянии ${stuckAt}`);
  } else {
    throw new Error(`Адрес ${address} вне диапазона для симуляции сбоя`);
  }
}

// Переменная для отслеживания состояния тестирования
let isTesting = false;

// Обработчик события для кнопки тестирования (March C-)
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

// Обработчик события для кнопки симуляции ошибки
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