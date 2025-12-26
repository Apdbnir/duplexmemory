/**
 * Файл: Core Logic Programmer Code
 * 
 * Этот файл содержит весь код, отвечающий за основную логику работы с памятью.
 * Включает в себя реализацию класса DigitalTwinRAM, методы для работы с памятью,
 * алгоритмы обнаружения ошибок и симуляции сбоев.
 */

/**
 * Класс, представляющий цифровой двойник оперативной памяти (RAM) с реализацией алгоритма тестирования March C-
 */
class DigitalTwinRAM {
  /**
   * Конструктор класса DigitalTwinRAM
   * @param {number} size - Размер памяти в байтах (максимум 256)
   */
  constructor(size = 256) {
    // Инициализация RAM с заданным размером (в байтах), максимум 256
    const actualSize = Math.min(size, 256);
    this.memory = new Array(actualSize).fill(0);
    this.size = actualSize;
    this.testLog = [];

    // Инициализация состояния цифрового двойника
    this.status = 'initialized';
    this.timestamp = Date.now();
  }

  /**
   * Чтение значения из определенного адреса памяти
   * @param {number} address - Адрес памяти для чтения
   * @returns {number} - Значение по указанному адресу
   */
  read(address) {
    if (address >= 0 && address < this.size) {
      return this.memory[address];
    } else {
      throw new Error(`Address ${address} out of bounds`);
    }
  }

  /**
   * Запись значения в определенный адрес памяти
   * @param {number} address - Адрес памяти для записи
   * @param {number} value - Значение для записи
   * @returns {boolean} - true, если запись успешна
   */
  write(address, value) {
    if (address >= 0 && address < this.size) {
      this.memory[address] = value & 0xFF; // Обеспечиваем хранение только 8 бит
      return true;
    } else {
      throw new Error(`Address ${address} out of bounds`);
    }
  }

  /**
   * Заполнение памяти определенным шаблоном
   * @param {number} pattern - Шаблон для заполнения
   * @param {number} start - Начальный адрес (по умолчанию 0)
   * @param {number} end - Конечный адрес (по умолчанию size-1)
   */
  fill(pattern, start = 0, end = this.size - 1) {
    const actualEnd = Math.min(end, this.size - 1, 255);
    for (let i = start; i <= actualEnd; i++) {
      this.memory[i] = pattern & 0xFF;
    }
  }

  /**
   * Заполнение памяти адресами в качестве значений (для отладки)
   */
  fillWithAddresses() {
    for (let i = 0; i < this.size; i++) {
      this.memory[i] = i & 0xFF;
    }
  }

  /**
   * Получение содержимого памяти в формате строки
   * @param {number} start - Начальный адрес (по умолчанию 0)
   * @param {number} length - Длина дампа (по умолчанию 16)
   * @returns {string} - Содержимое памяти в формате строки
   */
  getMemoryDump(start = 0, length = 16) {
    const end = Math.min(start + length, this.size);
    let dump = '';
    for (let i = start; i < end; i++) {
      dump += `0x${i.toString(16)}: 0x${this.memory[i].toString(16).padStart(2, '0')} `;
      if ((i - start + 1) % 8 === 0) dump += '\n';
    }
    return dump;
  }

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
  async marchCTest() {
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
  logTestStep(stepDescription) {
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
  logError(errorDescription) {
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
  getStatus() {
    return {
      status: this.status,
      size: this.size,
      timestamp: this.timestamp,
      errorCount: this.testLog.filter(log => log.type === 'error').length
    };
  }

  /**
   * Сброс цифрового двойника в начальное состояние
   */
  reset() {
    this.memory.fill(0);
    this.status = 'initialized';
    this.timestamp = Date.now();
    this.testLog = [];
    console.log('Digital Twin RAM has been reset');
  }

  /**
   * Симуляция сбоя памяти по определенному адресу
   * @param {number} address - Адрес для симуляции сбоя
   * @param {number} failureValue - Значение сбоя
   */
  simulateFailure(address, failureValue) {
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
  simulateStuckBitFailure(address, bitPosition, stuckAt) {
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

  /**
   * Переопределение чтения для учета залипших битов
   * @param {number} address - Адрес для чтения
   * @returns {number} - Значение по адресу с учетом залипших битов
   */
  read(address) {
    if (address >= 0 && address < this.size) {
      let value = this.memory[address];

      // Применение залипших битов, если они существуют
      if (this.stuckBits) {
        for (const [addrBitKey, stuckAt] of Object.entries(this.stuckBits)) {
          const [addr, bitPos] = addrBitKey.split(':').map(Number);
          if (addr === address) {
            if (stuckAt === 0) {
              value &= ~(1 << bitPos); // Принудительно установить бит в 0
            } else {
              value |= (1 << bitPos); // Принудительно установить бит в 1
            }
          }
        }
      }

      return value;
    } else {
      throw new Error(`Address ${address} out of bounds`);
    }
  }

  /**
   * Переопределение записи для учета залипших битов
   * @param {number} address - Адрес для записи
   * @param {number} value - Значение для записи
   * @returns {boolean} - true, если запись успешна
   */
  write(address, value) {
    if (address >= 0 && address < this.size) {
      // Применение залипших битов при записи
      if (this.stuckBits) {
        for (const [addrBitKey, stuckAt] of Object.entries(this.stuckBits)) {
          const [addr, bitPos] = addrBitKey.split(':').map(Number);
          if (addr === address) {
            if (stuckAt === 0) {
              value &= ~(1 << bitPos); // Принудительно установить бит в 0
            } else {
              value |= (1 << bitPos); // Принудительно установить бит в 1
            }
          }
        }
      }

      this.memory[address] = value & 0xFF; // Обеспечиваем хранение только 8 бит
      return true;
    } else {
      throw new Error(`Address ${address} out of bounds`);
    }
  }
}

// Переменная для отслеживания состояния тестирования
let isTesting = false;