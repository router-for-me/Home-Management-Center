export const ru = {
  common: {
    sessionSupport: {
      failed: 'Не удалось проверить поддержку поиска сеансов на сервере.',
      disabled: 'Поиск сеансов отключён на сервере.',
    },
    permissionChanges: {
      bindingStale: 'Привязка изменилась. Откройте заново для проверки.',
      limits:
        'Каналы модели объединяются и ограничиваются учётными данными, доступными ключу API. Без пересечения маршрутизация невозможна.',
      overwrites:
        'В предварительном просмотре указаны не все расширенные цены. Проверьте правила перед перезаписью.',
    },
    safetyMessages: {
      stateMismatch: 'Состояние не соответствует авторизации. Проверьте URL обратного вызова.',
      last: 'Последнее чтение {{time}}',
      invalidDuration: 'Введите целое число секунд от 1 до 86400.',
      pluginMissing: 'Выбранный плагин недоступен.',
    },
    sessions: {
      lookup: 'Поиск сессии',
      idPlaceholder: 'Поиск по ID',
      requestPlaceholder: 'Для дерева',
      sessionId: 'ID сессии',
      parentSessionId: 'ID родительской сессии',
      rootSessionId: 'ID корневой сессии',
      request: 'Полный ID запроса',
      tree: 'Дерево сессий',
      open: 'Открыть дерево',
      clear: 'Сбросить фильтр сессии',
      field: 'Искать по',
      missing: 'У записи нет сохранённого ID сессии.',
      unavailable: 'Сервер не объявил поддержку поиска сессий.',
      partial: 'Показана часть данных. Итоги могут быть неполными.',
      summary: 'Сессии {{sessions}} · Запросы {{requests}} · Токены {{tokens}}',
      node: 'Запросы {{count}} · Ошибки {{failed}}',
      fork: 'Ветка',
      compaction: 'Сжатие',
      toggle: 'Свернуть или развернуть {{id}}',
      records: 'К записям',
      timeline: 'Хронология запросов',
      turn: 'Ход и время',
      model: 'Модель и провайдер',
      status: 'Статус',
      failed: 'Ошибка',
      success: 'Успех',
      latency: 'Задержка / TTFT (мс)',
      tokens: 'Всего токенов',
      detail: 'Подробнее',
      choices: 'Выберите запись по ID запроса и времени.',
      noMatch: 'Совпадений нет. Откройте записи и уточните фильтр.',
      noDetails: 'Подробности запроса недоступны на этом сервере.',
    },
    pluginQuota: {
      checkBeforeReset:
        'Предыдущий сброс мог выполниться. Перед повторным сбросом проверьте квоту через плагин {{plugin}}.',
      title: 'Плагины и текущие квоты',
      auto: 'Автовыбор со встроенным сбором',
      only: 'Только {{id}}',
      fetch: 'Запросить квоту',
      reset: 'Сбросить квоту поставщика',
      warn: 'Сбросить квоту {{target}} через {{plugin}} и снять ограничение маршрутизации Home? Это необратимо.',
      done: 'Квота сброшена. Запросите данные заново.',
      success: 'Сбор завершён, снимок обновлён.',
      partial: 'Часть данных получена. Проверьте снимок.',
      failed: 'Ошибка операции с квотой. Проверьте поставщика.',
      missing: 'Учётные данные или плагин не найдены',
      pending: 'Сбор запрошен. Проверьте снимок позже.',
      'not-started': 'Новых заданий сбора нет',
      remaining: 'Осталось {{value}}',
      until: 'Сброс {{value}}',
      snapshot: 'Сохранённый снимок квоты',
    },
    modelStates: {
      title: 'Блокировка моделей',
      query: 'Запросить состояние',
      help: 'Укажите хотя бы один фильтр. Результаты относятся только к ответившему узлу.',
      model: 'Модель',
      provider: 'Поставщик модели',
      credentialId: 'ID учётных данных',
      missing: 'На этом узле учётные данные не найдены',
      notReady: 'Среда выполнения узла недоступна',
      snapshot: 'Узел Home {{node}} · Состояние на {{time}}',
      switched: 'Узел изменился',
      history: 'История, регистрация снята',
      blocked: 'Сейчас заблокировано',
      none: 'Блокировки нет',
      disabled: 'Отключено',
      cooldown: 'Ожидание квоты',
      other: 'Другое ограничение',
      refresh: 'Блокировка обновления',
      retry: 'Следующая попытка {{time}}',
      noTime: 'Время повтора не указано',
      detail: 'Исходная модель {{upstream}} · Ключ {{key}} · Прошлое состояние {{status}}',
      more: 'Далее',
      back: 'Назад',
    },
    credentialActions: {
      refresh: 'Обновить учётные данные',
      refreshAll: 'Обновить все учётные данные',
      scope:
        'Обновятся все подходящие включённые учётные данные независимо от фильтров и страницы.',
      refreshing: 'Обновление учётных данных…',
      count: 'Обработано {{total}} · Успешно {{success}} · Ошибок {{failed}}',
      done: 'Данные обновлены',
      failed: 'Ошибка обновления',
      none: 'Нет обработанных данных',
      unknown: 'Смена токена не подтверждена. Сначала проверьте или восстановите учётные данные.',
      cancel: 'Отменить авторизацию',
      cancelled: 'Авторизация отменена',
      stopped: 'Опрос остановлен. Отмена на сервере не подтверждена. Проверьте статус вручную.',
    },
    bindingEdit: {
      title: 'Изменить привязку',
      help: 'Изменения затронут ключи этой группы. Наследование доступа ключа снимет ограничение каналов этой привязки.',
    },
    modelModes: {
      title: 'Режимы работы',
      hint: 'Разделяйте запятыми, например ultra, persistent. Режимы не зависят от уровня и бюджета рассуждения.',
      unconfirmed: 'Настройки отправлены. Перезагрузите для проверки режимов.',
    },
    emailRemoval: {
      action: 'Отвязать почту',
      warning:
        'Адрес {{email}} будет освобождён, ожидающие письма отменены, ссылки подтверждения и сброса пароля недействительны. Для восстановления потребуется заново привязать и подтвердить адрес.',
      done: 'Почта отвязана',
    },
    userRate: {
      title: 'Множитель списаний',
      custom: 'Свой множитель',
      default: 'По умолчанию ×1',
      hint: '0.8 даёт скидку 20%, 0 — бесплатно. Условия баланса, периодические лимиты и правила цен сохраняются. Отключите для сброса.',
      invalid: 'Укажите неотрицательный множитель.',
      unconfirmed: 'Данные отправлены. Обновите страницу для проверки множителя.',
    },
    localCatalog: {
      title: 'Локальный каталог JSON',
      help: 'Выберите файл или вставьте JSON. Предпросмотр отправит каталог на текущий сервер Home.',
      paste: 'Вставьте JSON каталога',
      invalid: 'Укажите непустой объект JSON.',
      limit: 'Размер всего запроса не должен превышать 16 МиБ.',
      rejected: 'Не удалось проверить предпросмотр. Проверьте формат и поддержку на сервере.',
    },
    advancedPrice: {
      title: 'Расширенные цены',
      configured: 'Настроено',
      hint: 'Цены в долларах США. Пустое поле наследует базовую цену или отменяет доплату за единицу. Ноль означает бесплатно.',
      perImage: 'За созданное изображение',
      perSearch: 'За веб-поиск',
      add: 'Добавить множитель',
      effort: 'Уровень рассуждения',
      override:
        'Заменяет все цены, включая плату за запрос и доплаты. При ошибке расчёта используются цены из полей. Очистите для обычного расчёта.',
      invalid: 'Укажите неотрицательные цены и множители и разные непустые уровни.',
      unconfirmed:
        'Правило отправлено, расширенные поля не подтверждены. Обновите данные перед повторным созданием.',
    },
    chargeAudit: {
      filter: 'Диагностика списаний',
      all: 'Все списания',
      unpriced_model: 'Цена не задана',
      zero_price: 'Правило найдено, списание нулевое',
      any: 'Все отмеченные списания',
      legacy: 'Фильтрация по диагностике недоступна.',
      fallback: 'Ошибка выражения. Использованы цены из полей.',
      base: 'Базовая сумма',
      read: 'Учтённое чтение кеша',
      write: 'Учтённая запись в кеш',
      reasoning: 'Учтённые токены рассуждения',
      extra: 'Доплаты',
      expression: 'Формула цены',
      auth: 'Индекс учётных данных',
      breakdown: 'Состав списания',
      mismatch: 'Сумма детализации {{value}} отличается от списания.',
    },
    transactions: {
      title: 'Детали транзакций',
      off: 'Выкл.',
      active: 'Активно на этом узле',
      inactive: 'Вкл., на этом узле не действует',
      debug: 'Проверьте глобальный Debug на ответившем узле.',
      help: 'Запись каждой транзакции БД увеличивает объём журнала. Другие узлы обновятся при следующем опросе событий.',
      duration: 'Длительность в целых секундах (1–86400)',
      until: 'До {{time}}',
      check: 'Проверка',
      enable: 'Включить временно',
      disable: 'Отключить сейчас',
    },
    pricingPolicy: {
      unconfirmed:
        'Настройки оплаты загружены заново. Не удалось подтвердить изменения для {{fields}}.',
      title: 'Разрешить модели без цены',
      allow:
        'При отсутствии активного правила списание равно нулю и отмечается как unpriced_model.',
      restrict:
        'Ключи пользователей пропускают маршруты без цены, включая плагины ACP. Маршруты с ценой, даже нулевой, доступны. Если таких нет, Home вернёт model_not_found. Ключи без пользователя не затронуты.',
      upgrade:
        'Эта версия только сохраняет настройку. Обновите все узлы Home, чтобы ограничение действовало.',
      unknown: 'Применение ограничения не проверено для этой сборки. Проверьте все узлы Home.',
      confirm: 'Ограничить модели без цены?',
      stale: 'Настройки изменились. Откройте окно заново для проверки.',
    },
    operationState: {
      retry: 'Повторить',
      unsupported: 'Сервер не поддерживает эту операцию',
      unconfirmed: 'Изменение не подтверждено. Обновите данные перед повторной попыткой.',
      unavailable: 'Не удалось загрузить данные. Повторите попытку.',
      forbidden: 'Нет разрешения на эту операцию',
      invalid: 'Некорректный ответ сервера',
      empty: 'Нет данных',
      loading: 'Загрузка…',
      confirm: 'Подтвердить',
      refresh: 'Обновить',
    },
    dateRangePicker: {
      dateLabel: 'Диапазон дат',
      timeLabel: 'Период времени',
      custom: 'Свой период',
      presets: 'К готовым периодам',
      fromDate: 'Дата начала',
      toDate: 'Дата окончания',
      fromTime: 'Время начала',
      toTime: 'Время окончания',
      selectStart: 'Выберите дату начала',
      selectEnd: 'Выберите дату окончания',
      previousMonth: 'Предыдущий месяц',
      nextMonth: 'Следующий месяц',
      separator: '–',
      fromOnly: 'С {{date}}',
      toOnly: 'До {{date}}',
      placeholder: 'Выберите период',
      datePlaceholder: 'YYYY-MM-DD',
      dateHint: 'Формат: YYYY-MM-DD. Год — четыре цифры от 1970 до 9999.',
      invalidDate: 'Введите дату от 1970-01-01 до 9999-12-31.',
      invalidRange: 'Введите корректное время. Конец периода не может быть раньше начала.',
      timezone: 'Часовой пояс: {{timezone}}',
      clear: 'Очистить',
      apply: 'Применить',
    },
    productShortName: 'Home Center',
    close: 'Закрыть',
    routeLoading: 'Загрузка страницы',
    common: {
      cancel: 'Отмена',
      enabled: 'Включено',
      disabled: 'Отключено',
    },
    emptyValue: {
      notRecorded: 'Не записано',
    },
    caller: {
      userNotRecorded: 'Пользователь не записан',
      userNotBound: 'Нет привязки к пользователю',
      userNotBoundHint:
        'Этот клиентский ключ доступа не принадлежит учётной записи Home, поэтому в записи нет имени пользователя.',
    },
    actions: {
      manageConnection: 'Подключение',
      copyFailed: 'Не удалось скопировать',
      customizeColumns: 'Настроить столбцы',
    },
    rowActions: {
      more: 'Другие действия: {{target}}',
    },
    language: {
      switch: 'Язык',
    },
    theme: {
      switch: 'Переключить тему',
      mode: 'Режим',
      light: 'Светлая',
      dark: 'Темная',
      system: 'Системная',
    },
    navigation: {
      dashboard: 'Панель',
      upstream: 'Апстримы',
      accessKeys: 'Управление ключами',
      users: 'Пользователи и доступ',
      billing: 'Финансы и отчеты',
      config: 'Системная конфигурация',
      plugins: 'Плагины',
      usage: 'Использование и запросы',
      diagnostics: 'Диагностика вызовов',
      logs: 'Runtime logs',
      systemNodes: 'Сведения о системе',
    },
    navigationGroups: {
      operate: 'Работа',
      gateway: 'Шлюз',
      finance: 'Финансы',
      observe: 'Наблюдение',
      control: 'Управление',
    },
    navigationMeta: {
      dashboard: 'Обзор runtime',
      upstream: 'Учётные данные и поставщики моделей',
      accessKeys: 'Контроль клиентского доступа',
      users: 'Пользователи и доступ',
      billing: 'Биллинг и отчеты',
      config: 'Основные настройки шлюза',
      plugins: 'Магазин плагинов и отчеты узлов',
      usage: 'Анализ использования и диагностика запросов',
      diagnostics: 'Состояние вызовов и журналы запросов',
      logs: 'Gateway runtime и request error logs',
      systemNodes: 'Runtime и диагностика',
    },
    sidebar: {
      controlPlane: 'Консоль управления AI Gateway',
      backToEntry: 'Вернуться на страницу входа',
      collapse: 'Свернуть боковую панель',
      expand: 'Развернуть боковую панель',
      openMobile: 'Открыть навигацию',
      connectionStatus: {
        connected: 'Подключено',
        disconnected: 'Нет подключения',
        error: 'Сбой подключения',
        checking: 'Проверка…',
        connectedAction: 'Настроить подключение {{mode}}',
        disconnectedAction: 'Открыть управление подключением',
        errorAction: 'Проверить настройки подключения',
      },
    },
    commandPalette: {
      label: 'Глобальная палитра команд',
      description: 'Поиск страниц консоли и доступных действий.',
      trigger: 'Поиск команд',
      shortcut: '⌘K',
      placeholder: 'Поиск страниц или действий',
      empty: 'Подходящие команды не найдены.',
      groups: {
        session: 'Подключение',
      },
      commands: {
        manageConnection: {
          title: 'Управление подключением',
          connected: 'Посмотреть или изменить текущее подключение Management API',
          disconnected: 'Подключить запущенный Management API runtime',
          keywords: 'runtime endpoint management key',
        },
        disconnect: {
          title: 'Отключиться',
          description: 'Очистить текущую сессию Management API',
          keywords: 'выход очистить сессия',
        },
      },
    },
    runtimeMode: {
      cpa: 'CPA',
      'home-standalone': 'Home runtime',
      'home-cluster': 'Home cluster',
      unknown: 'Неизвестный runtime',
    },
    connectionDialog: {
      title: 'Подключиться к запущенному серверу',
      description: 'Введите management key для подключения к консоли управления.',
      cancel: 'Отмена',
      close: 'Закрыть окно подключения',
      baseUrl: 'Management endpoint',
      baseUrlHintDev:
        'Только dev. Укажите URL backend-сервиса, например http://127.0.0.1:8327. /v8/management добавится автоматически.',
      detectedRuntime: 'Доступный management endpoint обнаружен: {{endpoint}}',
      detectedProxyEndpoint: 'Обнаружен same-origin proxy endpoint: {{endpoint}}',
      managementKey: 'Management key',
      managementKeyPlaceholder: 'Введите Management Key',
      remember: 'Запомнить подключение',
      rememberHint:
        'Сохраняет endpoint и key в этом браузере. Оставьте выключенным, чтобы хранить их только в сессии этой вкладки.',
      connect: 'Подключить',
      update: 'Обновить подключение',
      connecting: 'Подключение',
      disconnect: 'Отключить',
      connectedAs: 'Подключено к {{mode}}.',
      errors: {
        managementKeyRequired: 'Management key обязателен.',
        legacyApi:
          'По этому адресу отвечает прежний API управления. Укажите адрес сервера с API V8 или обновите CLIProxyAPIHome.',
        routeUnavailable:
          'Маршрут API управления V8 недоступен. Проверьте адрес, путь обратного прокси и наличие ключа управления в настройках Home.',
        unexpectedResponse:
          'По этому адресу получен неожиданный ответ на запрос конфигурации V8. Проверьте адрес сервера и путь обратного прокси.',
        incompatibleConfigVersion:
          'Сервер сообщает версию конфигурации {{version}}. Для этой консоли нужна версия 8.',
        unreachable:
          'Не удалось подключиться к API управления. Проверьте адрес, порт и сетевое соединение.',
      },
    },
    embeddedPortal: {
      shellSubtitle: 'Панель управления AI-gateway',
      header: {
        adminConnect: 'Войти как администратор',
        adminConsole: 'Консоль администратора',
        userLogin: 'Вход пользователя',
        userWorkspace: 'Workspace пользователя',
        models: 'Каталог моделей',
      },
      hero: {
        titleLine1: 'Доступ к разным моделям',
        titleLine2Prefix: 'из одной ',
        titleLine2Accent: 'контролируемой точки',
        titleLine2Suffix: '',
        description:
          'Одна точка входа и единый набор правил, а адаптацию моделей, распределение учетных данных и учет использования берет на себя AI-gateway.',
        browseModels: 'Открыть каталог моделей',
      },
      providers: {
        gateway: 'AI-gateway',
        moreLabel: 'Другие модели',
        ariaLabel: 'Иконки основных провайдеров моделей',
      },
      capabilities: {
        title: 'Управляйте доступом к моделям и статистикой usage в одном месте',
        description:
          'Gateway берет на себя адаптацию моделей, configuration, выдачу credentials и attribution usage, чтобы команда фокусировалась на продукте.',
        ariaLabel: 'Ключевые возможности главной страницы',
        models: {
          title: 'Единый доступ к основным моделям',
          description:
            'Различия mainstream model providers, model configuration и availability собираются в одном месте.',
        },
        access: {
          title: 'Многоуровневое управление credentials и доступом',
          description:
            'Provider credentials, client keys и user access scopes управляются отдельно для выдачи, ротации и аудита.',
        },
        review: {
          title: 'Usage metrics и issue tracing',
          description:
            'Usage logs, error records и config changes остаются вместе как основа для восстановления, cost ownership и service review.',
        },
      },
      footer: {
        ariaLabel: 'Навигация в футере главной страницы',
        slogan: 'Доверенная AI control panel для CLIProxyAPIHome',
        copyright: '© {{year}} Home Center. MIT License.',
        product: {
          title: 'Продукт',
          about: 'О проекте',
          backend: 'GitHub',
        },
        legal: {
          title: 'Правовая информация',
          privacy: 'Политика приватности',
          terms: 'Условия сервиса',
        },
      },
    },
    accessPortal: {
      shellSubtitle: 'Точка входа',
    },
    adminAccess: {
      back: 'Назад к выбору входа',
      title: 'Подключение администратора',
      description: 'Подключитесь с помощью management key.',
    },
    userAccess: {
      back: 'Назад к выбору входа',
      fields: {
        username: 'Username',
        usernamePlaceholder: 'Введите username',
        emailOptional: 'Электронная почта (необязательно)',
        emailPlaceholder: 'Введите адрес электронной почты',
        emailHint: 'Подтвердите адрес, прежде чем использовать его для восстановления пароля.',
        password: 'Password',
        passwordPlaceholder: 'Введите password',
        confirmPassword: 'Подтвердите password',
        confirmPasswordPlaceholder: 'Введите password еще раз',
        totpCode: 'TOTP код',
        totpCodePlaceholder: 'Введите 6-значный код',
      },
      remember: 'Запомнить вход',
      rememberHint:
        'Сохраняет вход в этом браузере. Если выключено, хранится только в текущей вкладке.',
      processing: 'Обработка',
      authenticated: 'Вход выполнен как {{username}}.',
      login: {
        title: 'Вход пользователя',
        description: 'Войдите, чтобы управлять клиентскими ключами и безопасностью аккаунта.',
        action: 'Войти',
        forgotPassword: 'Забыли пароль?',
        switchPrompt: 'Нет аккаунта?',
        switchAction: 'Создать',
      },
      register: {
        title: 'Регистрация пользователя',
        description: 'Создайте аккаунт Home и перейдите в личную рабочую область.',
        action: 'Зарегистрироваться',
        switchPrompt: 'Уже есть аккаунт?',
        switchAction: 'Войти',
      },
      passkey: {
        description: 'Для этого аккаунта требуется Passkey. Завершите browser или system prompt.',
        action: 'Использовать Passkey',
      },
      validation: {
        usernameRequired: 'Username обязателен.',
        passwordRequired: 'Password обязателен.',
        passwordMismatch: 'Passwords не совпадают.',
        totpRequired: 'TOTP код обязателен.',
      },
    },
    userRecovery: {
      backToLogin: 'Назад ко входу',
      actions: {
        retry: 'Повторить',
        returnToLogin: 'Вернуться ко входу',
        returnToWorkspace: 'Вернуться в рабочую область',
        tryAnother: 'Отправить еще один запрос',
        requestNewLink: 'Запросить новую ссылку',
      },
      capabilities: {
        loading: 'Загрузка восстановления пароля...',
        loadError: 'Восстановление пароля временно недоступно. Повторите попытку позже.',
        disabled: 'На этом сервере Home восстановление пароля не настроено.',
        legacy: 'Эта версия Home не поддерживает восстановление пароля.',
      },
      forgot: {
        title: 'Восстановление пароля',
        description:
          'Введите подтвержденный адрес аккаунта. Результат намеренно одинаков для любого адреса.',
        email: 'Адрес электронной почты',
        emailPlaceholder: 'name@example.com',
        action: 'Отправить инструкции',
        acceptedTitle: 'Запрос принят',
        acceptedDescription:
          'Если подходящий аккаунт найден, инструкции по сбросу пароля будут отправлены. Проверьте входящие и спам.',
        validation: {
          emailRequired: 'Укажите адрес электронной почты.',
        },
      },
      reset: {
        title: 'Новый пароль',
        description: 'После сброса защита TOTP и Passkey останется включенной.',
        newPassword: 'Новый пароль',
        newPasswordPlaceholder: 'Введите новый пароль',
        confirmPassword: 'Подтвердите новый пароль',
        confirmPasswordPlaceholder: 'Введите новый пароль еще раз',
        action: 'Обновить пароль',
        successTitle: 'Пароль обновлен',
        successDescription:
          'Существующие пользовательские сессии завершены. Войдите снова; аккаунт по-прежнему может запросить TOTP или Passkey.',
        validation: {
          passwordRequired: 'Новый пароль обязателен.',
          passwordMismatch: 'Новые пароли не совпадают.',
        },
      },
      verify: {
        title: 'Подтверждение электронной почты',
        description: 'Подтвердите адрес, прежде чем использовать его для восстановления пароля.',
        confirmation: 'Подтвердить адрес, связанный с этим одноразовым запросом?',
        action: 'Подтвердить адрес',
        successTitle: 'Адрес подтвержден',
        successDescription:
          'Теперь этот адрес можно использовать для восстановления пароля, пока отправка писем включена.',
      },
      token: {
        capturing: 'Защищаем ссылку...',
        invalidReset: 'Ссылка сброса отсутствует, недействительна, истекла или уже использована.',
        invalidVerify:
          'Ссылка подтверждения отсутствует, недействительна, истекла или уже использована.',
      },
      errors: {
        network: 'Не удалось подключиться к Home. Проверьте соединение и повторите попытку.',
        invalidEmail: 'Введите корректный адрес электронной почты.',
        emailUnavailable: 'Этот адрес электронной почты нельзя использовать.',
        featureUnavailable:
          'На этом сервере Home подтверждение адреса и восстановление недоступны.',
        rateLimited: 'Подождите перед повторным запросом письма.',
        emailNotConfigured: 'Сначала добавьте адрес электронной почты.',
        invalidToken: 'Ссылка недействительна или истекла.',
        generic: 'Не удалось выполнить операцию безопасности. Повторите попытку.',
      },
    },
    userModels: {
      back: 'Назад к выбору входа',
      title: 'Каталог моделей',
      description:
        'Все модели, которые может обслуживать этот gateway, с возможностями и модальностями, заявленными этим кластером.',
      loading: 'Загрузка каталога моделей',
      count: 'Показано {{shown}} из {{total}} моделей',
      fetchedAt: 'Обновлено {{time}}',
      header: {
        signIn: 'Войти',
        workspace: 'Workspace пользователя',
      },
      actions: {
        refresh: 'Обновить',
        retry: 'Повторить',
      },
      signedOut: {
        title: 'Войдите, чтобы увидеть модели, доступные вашим ключам.',
        signIn: 'Войти',
        register: 'Создать аккаунт',
      },
      accessibleError: {
        title: 'Не удалось загрузить данные аккаунта',
        description:
          'Показан публичный каталог. Доступ к моделям для ключей аккаунта пока неизвестен. Причина: {{message}}',
      },
      access: {
        noApiKeys: {
          title: 'API-ключи еще не созданы',
          description:
            'У аккаунта нет клиентских ключей доступа, поэтому вызвать модели пока нельзя. Создайте ключ в workspace пользователя.',
        },
        modelGroups: {
          title: 'Ключи покрывают только часть каталога',
          description:
            'Сейчас {{keys}} ключей ограничены отдельными группами моделей. Модели вне этих групп показаны для справки и недоступны текущим ключам.',
        },
      },
      unsupported: {
        title: 'Сервер не публикует каталог моделей',
        description:
          'Подключенный экземпляр Home не предоставляет интерфейс каталога моделей. После обновления сервера каталог появится здесь.',
      },
      error: {
        title: 'Не удалось загрузить каталог моделей',
      },
      empty: {
        title: 'Модели пока не опубликованы',
        description: 'Этот gateway еще не опубликовал ни одной модели.',
      },
      filteredEmpty: {
        title: 'Нет моделей под текущие фильтры',
        description: 'Измените поисковый запрос или сбросьте фильтры, чтобы увидеть весь каталог.',
      },
      filters: {
        searchLabel: 'Поиск моделей',
        searchPlaceholder: 'Поиск по ID модели, названию или провайдеру',
        provider: 'Провайдер',
        allProviders: 'Все провайдеры',
        inputModality: 'Входная модальность',
        allModalities: 'Все входные модальности',
        quickFilters: 'Быстрые фильтры',
        accessibleOnly: 'Только мои ключи',
        sort: 'Сортировка',
        sortName: 'По названию',
        sortPriceAsc: 'Начальная цена: по возрастанию',
        sortPriceDesc: 'Начальная цена: по убыванию',
        clear: 'Сбросить фильтры',
        unreportedHidden: 'Модели с незаявленными возможностями скрыты',
      },
      value: {
        unreported: 'Не заявлено',
      },
      status: {
        supported: 'Поддерживается',
        unsupported: 'Не поддерживается',
        unknown: 'Не заявлено',
      },
      spec: {
        context: 'Длина контекста',
        maxOutput: 'Максимальный вывод',
        providers: 'Провайдеры',
        providersHint:
          'Вышестоящий провайдер, к которому обращается шлюз, и идентификатор в записях использования и биллинга. Он не указывает создателя модели.',
        ownedBy: 'Владелец',
        version: 'Версия',
        type: 'Тип',
      },
      modality: {
        input: 'Вход',
        output: 'Выход',
        unreported: 'Модальности не заявлены',
        unreportedDetail:
          'Ни один upstream не описал входные и выходные модальности этой модели. Это не значит, что она работает только с текстом.',
      },
      capability: {
        tools: {
          label: 'Вызов инструментов',
          supported: 'Вызов инструментов',
          unsupported: 'Без вызова инструментов',
          unknown: 'Вызов инструментов не заявлен',
        },
        structuredOutput: {
          label: 'Структурированный вывод',
          supported: 'Структурированный вывод',
          unsupported: 'Без структурированного вывода',
          unknown: 'Структурированный вывод не заявлен',
        },
        reasoning: {
          label: 'Рассуждение',
          supported: 'Рассуждение',
          unsupported: 'Без рассуждения',
          unknown: 'Рассуждение не заявлено',
          budgetRange: 'Бюджет рассуждения',
          budgetFlags: 'Управление бюджетом',
          canDisable: 'Можно отключить',
          dynamic: 'Динамический бюджет',
        },
        parameters: 'Поддерживаемые параметры',
        generationMethods: 'Способы генерации',
      },
      card: {
        copyId: 'Скопировать ID модели',
        copied: 'Скопировано: {{id}}',
        copyFailed: 'Не удалось скопировать ID модели.',
        noDescription: 'Описание не предоставлено.',
        access: {
          included: 'Доступна по ключу',
          excluded: 'Не покрыта ключом',
        },
      },
      price: {
        from: 'От',
        inSuffix: 'вход',
        outSuffix: 'выход / за 1 млн токенов',
        tiered: 'Ступеней: {{rungs}}',
        signedOut: 'Цены видны после входа',
        signedOutDetail: 'Войдите, чтобы увидеть полные ценовые ступени для вашего аккаунта.',
        notCovered: 'Ключи не покрывают эту модель',
        notCoveredDetail:
          'Модель не входит в группы, доступные вашим ключам, поэтому для текущего аккаунта применимой цены нет.',
        unavailable: 'Цена сейчас недоступна',
        unpublished: 'Цена не опубликована',
        unpublishedDetail:
          'Кластер не опубликовал цену для этой модели. Отсутствие цены не означает бесплатно: вызов может быть отклонен или тарифицирован по правилам, не показанным здесь.',
        ladderNote:
          'Цены указаны за 1 млн токенов и могут меняться с размером входа. Ниже перечислены все опубликованные кластером ступени.',
        serviceTier: 'Уровень сервиса',
        defaultTier: 'По умолчанию',
        noRungs: 'Для этого уровня ценовые ступени не опубликованы.',
        rungBase: 'Базовая ступень',
        rungFrom: 'От {{tokens}} входных токенов',
        input: 'Вход',
        output: 'Выход',
        reasoning: 'Рассуждение',
        cacheRead: 'Чтение кеша',
        cacheWrite: 'Запись кеша',
        request: 'За запрос',
        perCall: '/вызов',
        toolsDetails: 'Цены инструментов ({{count}})',
        pricingExpr: 'Формула тарификации:',
        tools: {
          webSearch: 'Веб-поиск',
          webSearchQuery: 'Поисковый запрос',
          webFetch: 'Загрузка страницы',
          xSearch: 'Поиск X',
          codeExecution: 'Выполнение кода',
          fileSearch: 'Поиск файлов',
          documentSearch: 'Поиск документов',
          mcp: 'Инструмент MCP',
          googleMaps: 'Google Карты',
          sourcesUsed: 'Источники',
          serverTools: 'Серверные инструменты',
        },
      },
      availability: {
        signedOut: 'Наблюдаемая доступность видна после входа',
        notCovered: 'Доступность наблюдается только для моделей, доступных вашим ключам.',
        unavailable: 'Доступность сейчас недоступна',
        rate: 'Доля успешных',
        samples: 'Наблюдений',
        failed: 'Ошибок: {{value}}',
        latency: 'Средняя задержка',
        ttft: 'Среднее время до первого токена',
        throughput: 'Скорость вывода',
        lastObserved: 'Последнее наблюдение',
        milliseconds: '{{value}} мс',
        tokensPerSecond: '{{value}} токенов/с',
        windowNote: 'Окно наблюдения — последние {{hours}} ч, с {{from}} по {{to}}.',
        insufficient: {
          title: 'Недостаточно наблюдений',
          description:
            'За последние {{hours}} ч зафиксировано только {{samples}} вызовов, что меньше требуемых {{minSamples}} для расчета доли успешных. Это означает нехватку данных, а не хорошую или плохую доступность.',
        },
      },
      detail: {
        specs: 'Характеристики',
        modalities: 'Модальности',
        capabilities: 'Возможности',
        pricing: 'Ценовые ступени',
        availability: 'Наблюдаемая доступность',
        close: 'Закрыть детали модели',
      },
    },
    userWorkspace: {
      back: 'Назад к выбору входа',
      title: 'Workspace пользователя',
      description:
        'Управление собственными клиентскими ключами и настройками безопасности аккаунта.',
      login: 'Перейти ко входу',
      register: 'Создать аккаунт',
      logout: 'Выйти',
      browseModels: 'Каталог моделей',
      signedOut: {
        title: 'Сначала войдите в user account',
        description:
          'После входа можно просматривать клиентские ключи, credits и настройки безопасности.',
      },
      summary: {
        user: 'Текущий пользователь',
        credits: 'Баланс credits',
        expiresAt: 'Сессия истекает',
        notAvailable: 'Недоступно',
      },
      billing: {
        title: 'Отчет по использованию',
        description:
          'Просмотрите баланс аккаунта, недавние расходы, рейтинг моделей и последние списания.',
        empty: 'В выбранном периоде нет данных использования.',
        actions: {
          refresh: 'Обновить отчет',
        },
        filters: {
          today: 'Сегодня',
          last7d: 'Последние 7 дней',
          last30d: 'Последние 30 дней',
          custom: 'Свой период',
        },
        metrics: {
          currentBalance: 'Текущий баланс',
          todaySpend: 'Расход сегодня',
          monthSpend: 'Расход за месяц',
        },
        topModels: {
          title: 'Топ моделей',
          empty: 'Данных по моделям пока нет.',
          requests: '{{count}} запросов',
        },
        records: {
          title: 'Последние списания',
          empty: 'В выбранном периоде нет списаний.',
          columns: {
            time: 'Время',
            provider: 'Provider',
            model: 'Модель',
            input: 'Входные токены',
            output: 'Выходные токены',
            amount: 'Сумма списания',
            balanceAfter: 'Баланс после',
          },
        },
        pagination: {
          range: '{{start}}-{{end}} / всего {{total}}',
          rows: '{{count}} строк',
          pageSize: 'Строк на странице',
          previous: 'Назад',
          next: 'Далее',
        },
      },
      keys: {
        title: 'Клиентские ключи',
        description:
          'Эти ключи используются клиентами для вызова Home server. Показаны только ключи текущего пользователя.',
        empty: 'У этого аккаунта пока нет клиентских ключей.',
        unrestricted: 'Без ограничений',
        table: {
          key: 'Ключ',
          scope: 'Scope',
          updatedAt: 'Обновлен',
          actions: 'Действия',
        },
        actions: {
          new: 'Новый ключ',
          refresh: 'Обновить ключи',
          create: 'Создать',
          save: 'Сохранить',
          copy: 'Копировать',
          edit: 'Изменить',
          delete: 'Удалить',
        },
        form: {
          key: 'Значение ключа',
          keyCreatePlaceholder: 'Оставьте пустым для генерации',
          keyEditPlaceholder: 'Введите новое значение',
          generatedHint: 'Если поле пустое, Home создаст новый клиентский ключ.',
          editHint: 'После сохранения клиенты должны использовать новое значение ключа.',
        },
        sheet: {
          createTitle: 'Новый клиентский ключ',
          createDescription: 'Созданный ключ будет принадлежать текущему пользователю.',
          editTitle: 'Изменить клиентский ключ',
          editDescription: 'Обновление значения не меняет владельца ключа.',
        },
        validation: {
          keyRequired: 'Новое значение ключа обязательно.',
        },
        deleteTitle: 'Удалить клиентский ключ?',
        deleteDescription: 'Удалить ключ {{key}}? Клиенты с этим ключом сразу потеряют доступ.',
      },
      security: {
        title: 'Безопасность аккаунта',
        description: 'Управляйте адресом восстановления, паролем, TOTP и Passkey.',
        password: {
          title: 'Смена password',
          description:
            'Смена пароля завершает другие пользовательские сессии. Этот браузер получит новую сессию.',
          newPassword: 'Новый password',
          newPasswordPlaceholder: 'Введите новый password',
          confirmPassword: 'Подтвердите password',
          confirmPasswordPlaceholder: 'Введите новый password еще раз',
          action: 'Обновить password',
        },
        email: {
          title: 'Адрес восстановления',
          description: 'На подтвержденный адрес можно отправлять инструкции по сбросу пароля.',
          verified: 'Подтвержден',
          unverified: 'Не подтвержден',
          notConfigured: 'Не настроен',
          loadingCapability: 'Проверяем поддержку электронной почты...',
          capabilityError: 'Не удалось проверить поддержку электронной почты.',
          disabled: 'На этом сервере Home подтверждение адреса и восстановление отключены.',
          legacy: 'Эта версия Home не поддерживает подтверждение адреса и восстановление.',
          current: 'Сохраненный адрес: {{email}}',
          changeLabel: 'Новый адрес электронной почты',
          addLabel: 'Адрес электронной почты',
          placeholder: 'name@example.com',
          saveHint: 'Сохранение сбросит прежнее подтверждение и запросит новое письмо.',
          save: 'Сохранить адрес',
          verifiedDescription: 'Этот адрес готов к восстановлению пароля.',
          unverifiedDescription:
            'Подтвердите адрес, прежде чем использовать его для восстановления.',
          emptyDescription: 'Добавьте адрес для самостоятельного восстановления пароля.',
          resend: 'Отправить письмо повторно',
          change: 'Изменить адрес',
          add: 'Добавить адрес',
        },
        totp: {
          title: 'TOTP two-step verification',
          description: 'Отсканируйте QR code в authenticator app и введите текущий code.',
          enabled: 'Включено',
          disabled: 'Выключено',
          showSetup: 'Показать setup',
          regenerate: 'Regenerate setup',
          secret: 'Secret',
          code: 'Code',
          codePlaceholder: 'Введите 6-значный code',
          bind: 'Привязать TOTP',
          delete: 'Удалить TOTP',
        },
        passkey: {
          title: 'Passkey',
          description: 'Добавьте browser или system Passkey для passwordless login.',
          count: 'Добавлено: {{count}}',
          empty: 'У этого аккаунта пока нет Passkey.',
          unnamed: 'Passkey без имени',
          namePlaceholder: 'Имя Passkey, например MacBook',
          create: 'Добавить Passkey',
          delete: 'Удалить Passkey',
          table: {
            name: 'Имя',
            createdAt: 'Создан',
            updatedAt: 'Обновлен',
            actions: 'Действия',
          },
        },
        validation: {
          passwordRequired: 'Новый password обязателен.',
          passwordMismatch: 'Новые passwords не совпадают.',
          totpSetupRequired: 'Сначала покажите или regenerate TOTP setup.',
          totpCodeRequired: 'TOTP code обязателен.',
          emailRequired: 'Адрес электронной почты обязателен.',
        },
        delete: {
          title: 'Удалить security setting?',
          totp: 'Удалить TOTP configuration для этого аккаунта? Sign-in больше не будет требовать TOTP codes.',
          passkey: 'Удалить Passkey "{{name}}"? Его больше нельзя использовать для sign-in.',
          action: 'Удалить',
        },
      },
      toast: {
        copied: 'Ключ скопирован.',
        keyCreated: 'Ключ создан.',
        keyUpdated: 'Ключ обновлен.',
        keyDeleted: 'Ключ удален.',
        passwordUpdated: 'Password обновлен.',
        totpEnabled: 'TOTP включен.',
        totpDeleted: 'TOTP удален.',
        passkeyCreated: 'Passkey добавлен.',
        passkeyDeleted: 'Passkey удален.',
        emailUpdated: 'Адрес сохранен.',
        emailUpdatedAndSent: 'Адрес сохранен, письмо подтверждения запрошено.',
        emailVerificationSent: 'Письмо подтверждения запрошено.',
      },
    },
    billingPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Подключите Management API, чтобы видеть финансовый обзор, списания, записи баланса и цены моделей.',
        action: 'Подключить management',
      },
      header: {
        title: 'Финансы и отчеты',
        description: 'Просмотр биллинга Home: факты списаний, записи баланса и цены моделей.',
      },
      actions: {
        refresh: 'Обновить текущий вид',
      },
      loading: {
        overviewTitle: 'Загрузка обзора биллинга',
        overviewDescription:
          'Читаем из Management API финансовые итоги, метрики использования, тренды и рейтинги.',
      },
      tabs: {
        label: 'Разделы биллинга',
        overview: 'Обзор',
        charges: 'Списания',
        balanceRecords: 'Баланс',
        modelPrices: 'Цены моделей',
      },
      filters: {
        today: 'Сегодня',
        last7d: 'Последние 7 дней',
        last30d: 'Последние 30 дней',
        custom: 'Свой период',
        user: 'Фильтр по пользователю',
        provider: 'Фильтр по провайдеру',
        model: 'Фильтр по ID модели',
        reportTimezoneMenuNote: 'Границы дат рассчитываются в {{timezone}}',
        reportTimezoneLoadError:
          'Не удалось прочитать часовой пояс отчетов. Текущий отчет не загружен.',
        reportTimezoneRetry: 'Повторить',
        reportTimezoneChanged: 'Часовой пояс отчетов изменен на {{timezone}}. Отчет обновлен.',
      },
      common: {
        actions: 'Действия',
        view: 'Открыть',
        edit: 'Изменить',
        delete: 'Удалить',
        save: 'Сохранить',
        copy: 'Копировать',
        enabled: 'Включено',
        disabled: 'Отключено',
        yes: 'Да',
        no: 'Нет',
        legacy: 'legacy',
      },
      settings: {
        modelSource: 'Источник ID модели для биллинга',
        model_request: 'ID модели запроса',
        model_response: 'ID модели ответа',
        modelRequestOptionDescription:
          'По умолчанию сопоставлять правила цены по ID модели запроса с откатом к response_model.',
        modelResponseOptionDescription:
          'Сопоставлять правила цены по response_model ответа с откатом к модели запроса.',
        serviceTierSource: 'Источник tier для биллинга',
        runtimeContextTitle: 'Контекст биллинга во время выполнения',
        globalBadge: 'Глобально',
        scopedPricingSupported: 'Поддерживаются Tier и диапазоны контекста',
        capabilityDetails: 'Показать возможности правил цены',
        schemaVersionTechnical: 'Возможность backend для правил цены: Rule schema v{{version}}.',
        currentRuntimeSource: 'Правила цены сейчас используют {{source}}',
        runtimeContextDescription:
          'Источники ID модели и Tier определяют сопоставление правил цены для новых запросов.',
        configure: 'Настроить сопоставление',
        publicModelPricing: 'Показывать цены в каталоге моделей без входа',
        publicModelPricingDescription:
          'Если включено, неавторизованные посетители могут просматривать тарифные сетки, стоимость инструментов и метрики доступности в публичном каталоге моделей.',
        dialogTitle: 'Настроить сопоставление цен',
        dialogDescription:
          'Выберите источники ID модели и Tier отдельно. Настройки влияют только на новые списания после сохранения.',
        defaultBadge: 'По умолчанию',
        requestOptionDescription:
          'Использовать Tier клиентского запроса. Стабильно работает с провайдерами, которые не возвращают Tier ответа.',
        responseOptionDescription:
          'Использовать Tier итогового ответа. При его отсутствии применяется Tier запроса, а fallback записывается в снимок цены.',
        policyTitle: 'Глобальное сопоставление цен',
        policyDescription:
          'Источники ID модели и Tier определяют сопоставление правил цены для новых запросов.',
        currentValue: 'Текущая политика',
        proposedValue: 'После сохранения:',
        change: 'Изменить',
        serviceTierSourceHint:
          'Выберите, сопоставлять будущие списания по tier запроса или итогового ответа. Изменения сохраняются отдельно.',
        request: 'Tier запроса',
        response: 'Tier ответа',
        requestHint: 'Для сопоставления правил используется tier из клиентского запроса.',
        responseHint:
          'Используется итоговый tier ответа; если он отсутствует, применяется tier запроса.',
        schemaVersion: 'Схема правил v{{version}}',
        legacyModeHint:
          'Backend поддерживает только плоские цены. Настройки tier, диапазона контекста и источника tier скрыты.',
        unsupported: 'Этот сервер не предоставляет настройки источников для сопоставления цен.',
        saved: 'Настройки сопоставления цен сохранены.',
        noResponseTierWarning:
          'В последних {{count}} подходящих запросах нет данных tier ответа. Режим ответа будет всегда откатываться к tier запроса.',
        fallbackSummary:
          '{{fallback}} из {{total}} последних подходящих запросов использовали tier запроса.',
        noResponseTierWarningProposed:
          'Если сохранить: ни один из последних {{count}} подходящих запросов не содержит tier ответа, поэтому все они используют tier запроса.',
        fallbackSummaryProposed:
          'Если сохранить: {{fallback}} из {{total}} последних подходящих запросов будут использовать tier запроса.',
        diagnosticsUnavailable:
          'Последняя диагностика tier недоступна. Перед сохранением убедитесь, что ответы стабильно содержат tier.',
        diagnosticsLoading: 'Загрузка последней диагностики tier…',
        confirmResponseTitle: 'Подтвердите сопоставление по Tier ответа',
        confirmResponseDescription:
          'В {{fallback}} из {{total}} последних подходящих запросов нет tier ответа, поэтому будет использован tier запроса. Все равно сохранить эту глобальную политику?',
        confirmResponseUnknownDescription:
          'Невозможно проверить покрытие tier ответа. После сохранения запросы без tier ответа будут использовать tier запроса. Все равно сохранить эту глобальную политику?',
        confirmResponseAction: 'Подтвердить и сохранить',
      },
      error: {
        description:
          'Не удалось загрузить данные биллинга. Проверьте, поддерживает ли backend эту возможность.',
      },
      pagination: {
        range: '{{start}}-{{end}} / всего {{total}}',
        rows: '{{count}} строк',
        pageSize: 'Строк на странице',
        previous: 'Назад',
        next: 'Далее',
      },
      overview: {
        empty: 'В выбранном периоде нет финансового обзора.',
        metrics: {
          totalChargeAmount: 'Всего списаний',
          totalRechargeAmount: 'Всего пополнений',
          totalDeductAmount: 'Всего ручных списаний',
          totalBalance: 'Суммарный баланс',
          activeUsers: 'Активные пользователи',
          financeSummary: 'Финансовый обзор',
          selectedRange: 'Выбранный период',
          currentSnapshot: 'Текущий снимок',
          usageSummary: 'Обзор использования',
          requests: 'Запросы',
          inputTokens: 'Входные токены',
          outputTokens: 'Выходные токены',
          cacheTokens: 'Токены кэша',
        },
        trend: {
          title: 'Тренд списаний',
          empty: 'Нет данных тренда.',
          requests: '{{count}} запросов',
        },
        rank: {
          topUsers: 'Топ пользователей',
          topModels: 'Топ моделей',
          topProviders: 'Рейтинг провайдеров',
          empty: 'Нет данных рейтинга.',
        },
      },
      charges: {
        title: 'Записи списаний',
        empty: 'В выбранном периоде нет записей списаний.',
        tokenSummary: 'Вход {{input}} / Выход {{output}} / Кэш {{cache}}',
        tokenSummaryCacheSplit:
          'Вход {{input}} / Выход {{output}} / Кэш R {{cacheRead}} / W {{cacheWrite}}',
        columns: {
          time: 'Время',
          user: 'Пользователь',
          key: 'Клиентский ключ',
          provider: 'Провайдер',
          model: 'Модель',
          request: 'Request ID',
          tokens: 'Токены',
          amount: 'Сумма списания',
          balanceAfter: 'Баланс после',
        },
      },
      chargeDetail: {
        title: 'Детали списания',
        description: 'Просмотр факта списания, токенов, снимка цены и изменения баланса.',
        requestId: 'Request ID',
        user: 'Пользователь',
        key: 'Клиентский ключ',
        provider: 'Провайдер',
        model: 'Модель',
        originalModel: 'Исходная модель',
        actualModel: 'Фактическая модель',
        endpoint: 'Endpoint',
        inputTokens: 'Входные токены',
        outputTokens: 'Выходные токены',
        cacheTokens: 'Токены кэша',
        matchedPriceRule: 'Сработавшее правило цены',
        unpricedDescription:
          'Без тарифа: {{provider}}/{{model}} учтён по нулевой цене. Проверьте настройку правила цены.',
        selectedTier: 'Tier выбранного правила',
        selectedBand: 'Нижняя граница контекста',
        requestedTier: 'Запрошенный tier',
        responseTier: 'Tier ответа',
        tierSource: 'Источник tier',
        effectiveTier: 'Фактический tier',
        responseTierFallback: 'Откат с tier ответа',
        tokenBuckets: 'Группы токенов',
        buckets: {
          uncachedInput: 'Некэшированный вход',
          cacheRead: 'Чтение кэша',
          cacheWrite: 'Запись кэша',
          output: 'Выход',
        },
        amount: 'Сумма списания',
        balanceBefore: 'Баланс до',
        balanceAfter: 'Баланс после',
        createdAt: 'Создано',
        priceSnapshot: 'Снимок цены',
        requestSummary: 'Сводка запроса',
      },
      balance: {
        title: 'Записи баланса',
        empty: 'В выбранном периоде нет записей баланса.',
        types: {
          recharge: 'Пополнение',
          deduct: 'Списание',
        },
        columns: {
          time: 'Время',
          user: 'Пользователь',
          type: 'Тип',
          amount: 'Изменение суммы',
          before: 'До',
          after: 'После',
          operator: 'Оператор',
          note: 'Примечание',
        },
      },
      balanceDetail: {
        title: 'Детали записи баланса',
        description: 'Просмотр созданной администратором записи пополнения или списания.',
        createdAt: 'Время',
        user: 'Пользователь',
        type: 'Тип',
        amount: 'Изменение суммы',
        balanceBefore: 'Баланс до',
        balanceAfter: 'Баланс после',
        operator: 'Оператор',
        note: 'Примечание',
      },
      prices: {
        title: 'Цены моделей',
        description: 'Управляйте ценами моделей для расчета будущих списаний по запросам.',
        empty: 'Цены моделей пока не настроены.',
        actions: {
          create: 'Новая цена',
          import: 'Импорт цен из каталога',
          refreshSynced: 'Проверить синхронизированные цены',
          createSelected: 'Создать {{count}}',
          selectModels: 'Выберите модели',
          toggleState: 'Переключить состояние цены модели {{model}}',
          editExact: 'Изменить правило цены {{rule}}',
          deleteExact: 'Удалить правило цены {{rule}}',
        },
        columns: {
          provider: 'Провайдер модели',
          model: 'ID модели',
          scope: 'Область правила',
          input: 'Цена входных токенов',
          output: 'Цена выходных токенов',
          cacheRead: 'Чтение кэша',
          cacheWrite: 'Запись кэша',
          request: 'За запрос',
          source: 'Источник',
          state: 'Состояние',
          updatedAt: 'Обновлено',
        },
        cacheWritePricing: {
          noSeparateRate: 'Без отдельного тарифа',
          noSeparateRateHint:
            'Нулевая цена записи кэша отключает отдельный тариф. В запросах в стиле OpenAI токены записи кэша продолжают оплачиваться по цене входных токенов; для других протоколов действуют их правила групп токенов.',
        },
        sources: {
          manual: 'Вручную',
          default: 'По умолчанию',
          sync: 'Синхронизация',
        },
        filters: {
          search: 'Поиск по ID модели или провайдеру',
          tier: 'Фильтр Tier',
          source: 'Фильтр источника',
          state: 'Фильтр состояния',
          allTiers: 'Все Tier',
          allSources: 'Все источники',
          allStates: 'Все состояния',
          clear: 'Сбросить фильтры',
          empty: 'Нет правил цен, соответствующих текущим фильтрам.',
        },
        sheet: {
          createTitle: 'Новая цена модели',
          createDescription: 'Создайте правило цены для будущих списаний.',
          importTitle: 'Импорт цен моделей',
          importDescription:
            'Сопоставьте модели с каталогом цен, проверьте предпросмотр и подтвердите нужные правила.',
          refreshSyncedTitle: 'Обновить синхронизированные цены',
          refreshSyncedDescription:
            'Загрузите цены из выбранного каталога и проверьте изменения существующих правил source=sync.',
          editTitle: 'Изменить цену модели',
          editDescription: 'Обновите правило цены для будущих списаний.',
        },
        form: {
          identity: 'Идентификатор модели',
          identityHint: 'Выберите модель из списка, чтобы создать правило сопоставления списаний.',
          modelSelect: 'Выберите модель',
          modelPlaceholder: 'Выберите модель',
          modelSearchPlaceholder: 'Поиск по ID модели, имени или названию провайдера',
          modelCandidateEmpty: 'Нет моделей, доступных для выбора.',
          modelSearchEmpty: 'Нет моделей по условиям поиска.',
          providerMetadataMissing:
            'Пропущено моделей без providers: {{count}}; проверьте ответ /models.',
          selectedModel: 'Выбранная модель',
          selectedModelsCount: 'Выбрано моделей: {{count}}',
          clearSelection: 'Очистить выбор',
          pricingTarget: 'Объект тарификации',
          selectedModelPlaceholder:
            'Сначала выберите модель. Правило цены будет применяться к ней.',
          reloadModels: 'Перезагрузить модели',
          provider: 'Провайдер модели',
          model: 'ID модели',
          serviceTier: 'Service tier',
          minInputTokens: 'Минимум входных токенов',
          ruleScope: 'Область сопоставления правила',
          ruleScopeHint:
            'Сначала выбирается точный tier, затем наибольшая нижняя граница входных токенов. Цена применяется ко всему запросу.',
          globalTierPolicy: 'Текущий глобальный источник Tier',
          matchingChain:
            '{{source}} → точный Tier → универсальный Tier → наибольший подходящий диапазон контекста',
          contextPreset: 'Диапазон контекста',
          scopeSummary: 'Совпадение: {{tier}}, {{band}}; цена применяется ко всему запросу.',
          legacyScopeHint:
            'Backend не поддерживает tier и диапазон контекста в идентификаторе правила. Форма отправит только плоские поля цены.',
          input: 'Цена входа за 1M токенов',
          output: 'Цена выхода за 1M токенов',
          cacheRead: 'Цена чтения кэша за 1M токенов',
          cacheWrite: 'Цена записи кэша за 1M токенов',
          request: 'Цена за запрос',
          pricing: 'Правила цены',
          pricingHint:
            'Эти цены применяются к будущим списаниям. Цена записи кэша выше нуля использует отдельный тариф. При нулевой цене в запросах в стиле OpenAI токены записи кэша продолжают оплачиваться по цене входных токенов. Исторические списания сохраняют исходный снимок цены.',
          batchHint:
            'Выберите одну или несколько моделей. Цены применяются только к будущим списаниям; история не пересчитывается.',
          state: 'Состояние записи',
          stateHint:
            'Состояние включения определяет, будет ли это правило цены применяться к будущим списаниям.',
          enabled: 'Состояние включения',
          note: 'Примечание',
        },
        tiers: {
          wildcard: 'Все tier (*)',
          standard: 'Standard',
          flex: 'Flex',
          priority: 'Priority',
          ultrafast: 'Ultrafast',
        },
        scope: {
          baseContext: 'Базовый контекст',
          over272K: '>272K входных токенов',
          fromTokens: 'От {{count}} входных токенов',
          flatPrice: 'Плоское правило совместимости',
          custom: 'Своя нижняя граница',
        },
        validation: {
          modelRequired: 'Выберите провайдера модели и ID модели.',
          priceInvalid: 'Цены должны быть числами больше или равными 0.',
          minInputTokensInvalid: 'Введите безопасное неотрицательное целое число.',
        },

        import: {
          manualConfirmHint:
            'Импорт только готовит предпросмотр. Запись не выполняется, пока вы не выберете строки и не подтвердите.',
          refreshPresetTitle: 'Включен режим обновления синхронизированных цен',
          refreshPresetHint:
            'Включены только существующие базовые правила source=sync. При применении выбранные правила обновятся по актуальным ценам models.dev.',
          candidateErrorTitle: 'API моделей-кандидатов недоступен',
          candidateIssueTitle: 'Данные моделей-кандидатов неполные',
          reloadCandidates: 'Перезагрузить кандидатов',
          candidateFailedEmpty:
            'Модели-кандидаты не загружены. Перезагрузите кандидатов или проверьте ответ Management API.',
          catalogReady: '{{source}}: загружено моделей — {{count}} ({{time}}).',
          catalogFailed:
            'Не удалось загрузить каталог цен. Нажмите «Обновить предпросмотр», чтобы повторить попытку.',
          serverPreviewBadge: 'Предпросмотр сервера',
          legacyPreviewBadge: 'Режим совместимости',
          serverPreviewFailed: 'Не удалось создать серверный предпросмотр.',
          refreshServerPreview: 'Обновить предпросмотр',
          legacyPreviewWarning:
            'Backend не предоставляет серверный предпросмотр и транзакционное применение. Режим совместимости не защищает от одновременного изменения цен.',
          serverIssuesTitle: 'Замечания проверки сервера',
          previewInvalid: {
            expired: 'Серверный предпросмотр истек. Обновите его перед применением.',
            stale: 'Политика цен изменилась после создания предпросмотра. Обновите его.',
          },
          policyTitle: 'Политика формирования цен',
          policyHint:
            'Множители преобразуют официальные цены в абсолютные цены Home. Импорт записывает только базовое правило service tier=* и min input tokens=0. Модели с дополнительными измерениями цены блокируются, чтобы не записывать неполную цену.',
          defaultMultiplier: 'Множитель по умолчанию',
          overwriteMode: 'Обработка существующих правил',
          overwriteMissing: 'Только создать отсутствующие',
          overwriteSync: 'Создать отсутствующие + обновить source=sync',
          overwriteAll: 'Создать отсутствующие + обновить все',
          refreshApplyMode: 'Обновить выбранные правила source=sync',
          overwriteWarning:
            'Этот режим может перезаписать ручные или default-правила: {{count}}. Для выбранных строк потребуется повторное подтверждение.',
          advancedPolicy: 'Расширенная политика цен',
          showAdvancedPolicy: 'Развернуть расширенное формирование цен',
          hideAdvancedPolicy: 'Свернуть расширенное формирование цен',
          modifiedBadge: 'Изменено',
          advancedPolicySummary:
            'Правил множителя: {{rules}} · псевдонимов: {{aliases}} · построчных множителей: {{rowOverrides}} · {{cache}} · {{zero}}',
          advancedPolicyHint:
            'Расширенные настройки влияют на цены предпросмотра и сохраняются локально для текущего адреса Management API.',
          cachePricesIncluded: 'цены кэша включены',
          cachePricesExcluded: 'цены кэша исключены',
          zeroCostIncluded: 'нулевые модели включены',
          zeroCostExcluded: 'нулевые модели пропускаются',
          restoreDefaults: 'Восстановить настройки импорта',
          resetPreferencesTitle: 'Восстановить настройки импорта?',
          resetPreferencesDescription:
            'Будут сброшены набор целей, обработка существующих правил, базовый множитель, расширенные правила, псевдонимы, цены кэша и настройки нулевых моделей.',
          resetPreferencesSuccess: 'Настройки импорта восстановлены.',
          runtimeContextTitle: 'Контекст сопоставления во время выполнения',
          runtimeContextChain:
            '{{source}} → точный Tier → универсальный Tier → наибольший подходящий диапазон контекста',
          previewPolicySummaryTitle: 'Политика этого предпросмотра',
          targetsTitle: 'Цели импорта',
          targetsHint:
            'Ограничьте модели Home, которые попадут в предпросмотр до сопоставления и расчета цен.',
          catalogSource: 'Источник цен',
          catalogSources: {
            auto: 'Авто (models.dev + OpenRouter + LiteLLM)',
            openrouter: 'OpenRouter',
            litellm: 'LiteLLM',
            modelsDev: 'models.dev',
          },
          providerFilter: 'Провайдер',
          allProviders: 'Все провайдеры',
          targetFilter: 'Набор целей',
          targetFilters: {
            all: 'Все кандидаты',
            missing: 'Только без базового правила',
            synced: 'Правила source=sync',
            selected: 'Выбранные вручную модели',
          },
          targetsCount: 'В следующий предпросмотр войдет моделей: {{count}}.',
          multiplierRulesTitle: 'Упорядоченные правила множителей',
          addRule: 'Добавить правило',
          ruleLabel: 'Название',
          ruleMode: 'Сопоставление',
          rulePattern: 'Шаблон',
          ruleMultiplier: 'Множитель',
          ruleModes: {
            prefix: 'Префикс',
            regex: 'Regex',
          },
          moveRuleUp: 'Переместить правило выше',
          moveRuleDown: 'Переместить правило ниже',
          removeRule: 'Удалить правило',
          aliasRulesTitle: 'Псевдонимы моделей',
          addAlias: 'Добавить псевдоним',
          aliasTarget: 'ID модели Home',
          aliasSources: 'Предпочтительные ID моделей каталога, через запятую',
          removeAlias: 'Удалить псевдоним',
          includeCache: 'Включать цены кэша',
          includeZeroCost: 'Разрешить нулевые официальные цены',
          previewTitle: 'Предпросмотр и подтверждение',
          previewHint: 'Выбрано {{selected}} / доступно {{selectable}} / всего {{total}}',
          unmatchedModelHint:
            'В каталоге нет цены для {{model}}. В разделе «Цены моделей» нажмите «{{action}}», чтобы задать её вручную.',
          previewUnavailable: 'Предпросмотр временно недоступен.',
          summaryCreates: 'Создать',
          summaryUpdatesSync: 'Обновить sync',
          summaryOverwrites: 'Перезаписать',
          summaryNotSelectable: 'Недоступно',
          summaryNotApplied: 'Не применено',
          selectedOverwriteWarning:
            'Выбранные строки перезапишут manual: {{manual}} и default: {{default}}.',
          selectAll: 'Выбрать все применимые',
          clearSelection: 'Очистить выбор',
          exportPreview: 'Экспорт предпросмотра',
          searchPlaceholder: 'Поиск поставщика, модели или совпадения в каталоге',
          resolveMatchPlaceholder: 'Выберите модель из каталога',
          applyMatchOverride: 'Пересоздать предпросмотр',
          loadingPreview: 'Загрузка предпросмотра…',
          emptyPreview: 'Нет моделей для предпросмотра.',
          selectRow: 'Выбрать {{model}} ({{tier}}, {{band}})',
          rowMultiplier: 'Множитель для {{model}} ({{tier}}, {{band}})',
          progressTitle: 'Применение правил цен моделей',
          columns: {
            status: 'Статус',
            action: 'План операции',
            sourceModel: 'Совпадение в каталоге',
            official: 'Официальные цены входа/выхода',
            multiplier: 'Множитель',
            writeFields: 'Поля записи',
            writeRule: 'Метаданные правила',
            existing: 'Существующее правило',
          },
          fields: {
            serviceTier: 'Service tier',
            minInputTokens: 'Начальные токены',
            input: 'Вход',
            output: 'Выход',
            cacheRead: 'Чтение кэша',
            cacheWrite: 'Запись кэша',
            request: 'Запрос',
            source: 'Источник',
            enabled: 'Состояние',
          },
          status: {
            matched: 'Совпадение',
            ambiguous: 'Неоднозначно',
            unmatched: 'Нет совпадения',
            zero_cost: 'Нулевая цена',
            conflict: 'Конфликт',
            invalid: 'Некорректный предпросмотр',
            unsupported: 'Неподдерживаемая тарификация',
          },
          actions: {
            create: 'Создать',
            update_sync: 'Обновить sync',
            overwrite: 'Перезаписать',
            skip: 'Пропустить',
            review: 'Проверить',
          },
          statusFilter: {
            label: 'Фильтр строк предпросмотра по статусу',
            all: 'Все строки',
            applicable: 'Применимые',
            review: 'Проверить',
            skipped: 'Пропущено',
          },
          reasons: {
            no_models_dev_match: 'В каталоге нет подходящей цены',
            zero_official_cost: 'Официальная цена нулевая; исключено политикой',
            zero_final_cost: 'Множитель обнуляет итоговую цену; исключено политикой',
            matched_preferred_alias: 'Совпадение по предпочтительному alias',
            multiple_matches: 'Найдено несколько совпадений',
            multiple_matches_with_candidates: 'Несколько совпадений: {{matches}}',
            missing_cost: 'В записи models.dev нет полей цены',
            invalid_price_values: 'models.dev содержит отрицательную или некорректную цену',
            unsupported_price_dimensions:
              'models.dev содержит измерения цены, которые этот импорт не может представить полностью',
            invalid_preview_status: 'Сервер вернул неподдерживаемый статус предпросмотра',
            missing_preview_action: 'Сервер не указал запланированное действие',
            invalid_preview_action: 'Сервер вернул неподдерживаемое запланированное действие',
            missing_final_prices: 'Сервер вернул не все поля для записи',
            missing_write_rule: 'Сервер не вернул полные метаданные итогового правила',
            missing_write_note: 'Сервер не вернул примечание для аудита синхронизации',
            invalid_write_note: 'В примечании не указаны совпавшие поставщик и модель models.dev',
            missing_official_prices: 'Сервер не вернул официальные исходные цены',
            missing_source_match: 'Сервер не указал совпавшую запись models.dev',
            invalid_multiplier: 'Сервер вернул некорректный множитель',
            missing_preview_identity: 'Сервер не вернул поставщика и ID модели',
            invalid_preview_scope:
              'Сервер не вернул корректные service tier и диапазон входных токенов',
            missing_row_key: 'Сервер не вернул стабильный ключ строки',
            missing_applicability: 'Сервер явно не указал применимость строки',
            invalid_existing_rule: 'Снимок текущего правила неполный или некорректный',
            missing_existing_rule: 'Для запланированного обновления нет снимка текущего правила',
            missing_existing_revision: 'В снимке текущего правила нет ревизии',
            inconsistent_preview_action:
              'Запланированное действие не соответствует текущему правилу',
            inconsistent_existing_identity:
              'Снимок текущего правила относится к другому поставщику или модели',
            inconsistent_rule_scope:
              'Tier или диапазон токенов текущего/итогового правила не совпадает с целью',
            source_stale:
              'Снимок models.dev старше рекомендуемого срока; проверьте время источника перед применением',
            matched: 'Точное совпадение',
            matchCandidate: 'Кандидат {{match}}',
          },
          existingRule: 'Есть ({{source}})',
          noExisting: 'Нет',
          validation: {
            selectRows: 'Выберите хотя бы одну строку предпросмотра.',
            refreshPreview: 'Обновите серверный предпросмотр перед применением.',
            existingRuleMissing:
              'Существующее правило цены изменилось или исчезло до применения в режиме совместимости.',
          },
          result: {
            applied: {
              title: 'Импорт применен',
              description:
                'Создано: {{created}}, обновлено: {{updated}}, перезаписано: {{overwritten}}, ошибок: {{failed}}.',
            },
            partial: {
              title: 'Импорт применен частично',
              description:
                'Создано: {{created}}, обновлено: {{updated}}, перезаписано: {{overwritten}}, ошибок: {{failed}}. Проверьте строки с ошибками.',
            },
            failed: {
              title: 'Импорт не выполнен',
              description: 'Операция не завершена. Ошибок: {{failed}}. Обновите предпросмотр.',
            },
            conflict: {
              title: 'Импорт заблокирован конфликтами',
              description:
                'Правила цен изменились после предпросмотра. Конфликтов или ошибок: {{failed}}.',
            },
            expired: {
              title: 'Предпросмотр истек',
              description: 'Сервер отклонил истекший предпросмотр. Обновите его.',
            },
            status: 'Результат',
            message: 'Сообщение',
            rowStatus: {
              failed: 'Ошибка',
              conflict: 'Конфликт',
              created: 'Создано',
              updated: 'Обновлено',
              overwritten: 'Перезаписано',
              skipped: 'Пропущено',
            },
            retryFailed: 'Повторить предпросмотр ошибок',
            export: 'Экспорт результата',
          },
          confirmOverwriteTitle: 'Подтвердите перезапись цен',
          confirmOverwriteDescription:
            'Будет создано: {{create}}, обновлено source=sync: {{sync}}, перезаписано manual/default: {{overwrite}}, не применено: {{skipped}}.',
          confirmOverwriteRisk:
            'Режим совместимости отправляет отдельный CRUD-запрос для каждого правила. При ошибке предыдущие строки могут уже сохраниться; состояние enabled сохраняется.',
          confirmServerAtomicRisk:
            'Сервер объявляет атомарное применение. Frontend отправит одну revision предпросмотра и один ключ идемпотентности.',
          confirmOverwriteAcknowledgement:
            'Я понимаю, что выбранные manual/default правила станут source=sync, а их цены и примечание будут заменены значениями из предпросмотра.',
          confirmOverwriteAction: 'Применить выбранное',
          confirmApplyLabel: 'Подтвердить',
          confirmApply: 'Подтвердить ({{count}})',
          complete: 'Готово',
          applied: 'Применено подтвержденных цен: {{count}}.',
          recovery: {
            title: 'Результат предыдущего применения не подтвержден',
            description:
              'Запрос для {{count}} правил мог быть уже обработан. Не создавайте новый предпросмотр; безопасно повторите исходный запрос с тем же ключом идемпотентности.',
            retry: 'Безопасно повторить исходный запрос',
            discard: 'Удалить запись восстановления',
            unknownError: 'Невозможно подтвердить, завершил ли сервер это применение.',
            storageFailed:
              'Браузер не смог сохранить запись восстановления, поэтому запрос не был отправлен. Проверьте доступ к session storage.',
            discardTitle: 'Удалить запись неподтвержденного применения?',
            discardDescription:
              'Будут удалены только данные восстановления в браузере. Это не отменит записи, которые сервер мог уже выполнить, и исходный результат больше нельзя будет получить по этому ключу.',
            discardAction: 'Все равно удалить запись',
          },
        },
        delete: {
          title: 'Удалить цену модели?',
          description:
            'Удалить цену модели {{model}}? Исторические списания сохранят свои снимки цен.',
        },
      },
      toast: {
        copied: 'Скопировано.',
        pricesCreated: 'Создано цен моделей: {{count}}.',
        priceUpdated: 'Цена модели обновлена.',
        deleted: 'Удалено.',
        actionFailed: 'Действие не выполнено. Проверьте ответ backend API.',
      },
    },
    dashboard: {
      disconnected: {
        title: 'Подключите management runtime',
        description: 'Введите management key для подключения к консоли управления.',
        detectedRuntime:
          'Доступный Management API найден. Введите management key, чтобы завершить подключение: {{endpoint}}',
        detectedProxyEndpoint:
          'Same-origin proxy endpoint найден. Введите management key, чтобы завершить подключение: {{endpoint}}',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить данные панели',
        description: 'Проверьте management endpoint, management key и доступность runtime.',
        retry: 'Повторить',
      },
      health: {
        ready: {
          title: 'Вызовы моделей доступны',
          description:
            'Обнаружены доступные модели и клиентский ключ. Доступ к моделям может обеспечиваться ключами модельных сервисов либо OAuth и файловыми учетными данными.',
        },
        modelStatusUnknown: {
          title: 'Не удалось подтвердить доступность моделей',
          description:
            'Не удалось загрузить данные доступных моделей. Повторите синхронизацию или проверьте состояние данных, не считая текущие нулевые значения отсутствующей конфигурацией.',
        },
        needsUpstreamAccess: {
          title: 'Добавьте доступ к вышестоящим моделям',
          description:
            'В runtime нет доступных моделей, ключей модельных сервисов или учетных данных аккаунтов. Настройте хотя бы один способ доступа к вышестоящему сервису.',
        },
        reviewUpstreamAccess: {
          title: 'Сейчас нет доступных моделей',
          description:
            'Вышестоящая конфигурация найдена, но runtime не зарегистрировал доступные модели. Проверьте модельные сервисы, учетные данные и сопоставления моделей.',
        },
        needsClientKey: {
          title: 'Создайте клиентский ключ доступа',
          description:
            'В runtime есть доступные модели, но у клиентов еще нет ключа для вызова gateway API.',
        },
        limited: {
          title: 'Сервис подключен с ограниченными возможностями',
          description:
            'Основные данные загружены, но этот runtime не предоставляет все observability routes. Управление моделями, учетными данными и конфигурацией остается доступным.',
        },
        degraded: {
          title: 'Сервис подключен, есть пункты для проверки',
          description:
            'Основные данные загружены, но ошибки запросов, Debug режим или маршрутизация требуют проверки. Начните с рекомендуемых действий ниже.',
        },
      },
      header: {
        refresh: 'Синхронизировать',
        syncing: 'Синхронизация',
        runtime: 'Подключенный сервер: {{mode}}',
        version: 'Последняя доступная версия: {{version}}',
        updatedAt: 'Последняя синхронизация: {{time}}',
      },
      recommendedActions: {
        title: 'Рекомендуемые действия',
        configureProviders: 'Настроить модельный сервис',
        addCredential: 'Добавить учетные данные',
        reviewModelServices: 'Проверить модельные сервисы',
        reviewCredentials: 'Проверить учетные данные',
        createClientKey: 'Создать клиентский ключ',
        checkRouting: 'Проверить маршрутизацию',
        reviewDebug: 'Проверить Debug режим',
        reviewDataStatus: 'Проверить состояние данных',
      },
      status: {
        unknown: 'Неизвестно',
        enabled: 'Включено',
        disabled: 'Выключено',
        available: 'Доступно',
        unavailable: 'Недоступно',
        notAvailableShort: 'Н/Д',
      },
      drillDown: {
        open: 'Открыть детали: {{title}}',
        openIssue: 'Открыть страницу для {{title}}',
      },
      metrics: {
        providers: {
          title: 'Включенные ключи модельных сервисов',
          detail: 'Подключено типов модельных сервисов: {{count}}',
        },
        credentials: {
          title: 'Включенные учетные данные',
          detail: 'Найдено записей учетных данных: {{count}}',
        },
        clientKeys: {
          title: 'Клиентские ключи доступа',
          detail: 'Ключей для вызова серверного API: {{count}}',
        },
        nodes: {
          title: 'Узлы runtime',
          detail: 'CPA-узлов: {{count}}',
          clusterDetail: 'На {{count}} Home-узлах',
        },
      },
      operatingKpis: {
        tokens: {
          title: 'Общий расход токенов',
          detail: 'Активных моделей: {{value}}',
          unavailable: 'Пока нет использования',
        },
        requests: {
          title: 'Всего запросов',
          detail: 'Неудачных запросов: {{value}}',
          unavailable: 'Пока нет запросов',
        },
        successRate: {
          title: 'Успешность запросов',
          detail: 'Доля ошибок: {{value}}',
          unavailable: 'Пока нет успешности',
        },
        activeClientKeys: {
          title: 'Активные ключи доступа',
          detail: 'Использовано execution credentials: {{value}}',
          unavailable: 'Пока нет активных ключей',
        },
      },
      rankPreview: {
        requestsTokens: '{{requests}} запросов · {{tokens}} токенов',
        failed: 'Ошибок: {{count}}',
      },
      keyStatus: {
        title: 'Состояние ключей',
        summary: 'Активных: {{active}} · тихих: {{quiet}} · всего: {{total}}',
        unavailable: 'В этом периоде нет вызовов по ключам.',
        emptyTop: 'Рейтинга ключей пока нет.',
      },
      modelUsage: {
        title: 'Распределение моделей',
        summary: 'Моделей с вызовами за период: {{count}}',
        unavailable: 'В этом периоде нет вызовов моделей.',
        emptyTop: 'Рейтинга моделей пока нет.',
      },
      usageConsumptionTrend: {
        title: 'Общий тренд потребления',
        summary: '{{buckets}} интервалов · всего {{tokens}} токенов',
        tooltip: {
          tokens: 'Расход токенов',
          tokenValue: '{{value}} токенов',
          requests: 'Запросы',
        },
        accessibility: {
          keyboardInstructions:
            'Сфокусируйтесь на графике и используйте клавиши со стрелками влево и вправо для просмотра интервалов.',
        },
      },
      usageActivity: {
        title: 'Состояние запросов',
        summary:
          '{{activeBuckets}} / {{totalBuckets}} активных интервалов · {{requests}} запросов · {{successRate}} успешно',
        range: '{{from}}–{{to}} · {{interval}}',
        matrixLabel: 'Матрица состояния запросов',
        bucketTitle: '{{label}}: запросов {{requests}} · успех {{successRate}}',
        interval: {
          minute: 'По минутам',
          hour: 'По часам',
          day: 'По дням',
          week: 'По неделям',
        },
        status: {
          healthy: 'Норма',
          degraded: 'Снижение',
          unavailable: 'Недоступно',
          empty: 'Нет трафика',
          unknown: 'Неизвестно',
        },
      },
      providers: {
        title: 'Подключение модельных сервисов',
        emptyTitle: 'Модельные сервисы не настроены',
        emptyDescription:
          'Модельные ключи пока не настроены. Добавьте модельный сервис, чтобы шлюз мог перенаправлять запросы upstream.',
        emptySupportedProviders:
          'Поддерживаются Gemini, Claude, Codex, xAI, Vertex и OpenAI-compatible сервисы.',
        emptySupportedProvidersCpa:
          'Поддерживаются Gemini, Claude, Codex, Vertex и OpenAI-compatible сервисы.',
        configureAction: 'Настроить модельный сервис',
        total: 'Всего',
        active: 'Доступно',
        disabled: 'Отключено',
      },
      providerNames: {
        gemini: 'Gemini',
        interactions: 'Google Interactions',
        claude: 'Claude',
        codex: 'Codex',
        xai: 'xAI',
        meta: 'Meta',
        vertex: 'Vertex',
        openaiCompatibility: 'OpenAI',
      },
      config: {
        title: 'Ключевые переключатели',
      },
      configChecks: {
        requestLog: 'Журнал запросов',
        usageStatistics: 'Статистика использования',
        fileLogging: 'Файловые журналы',
        debug: 'Debug режим',
        routing: 'Стратегия маршрутизации',
      },
      capabilityNames: {
        nodes: 'Топология узлов',
        usage: 'Статистика использования',
        logs: 'Журналы запросов',
        requestErrorLogs: 'Журналы ошибок',
        users: 'Управление пользователями',
        accessGroups: 'Области доступа',
      },
      credentials: {
        title: 'Источники учетных данных',
        empty: 'Записей учетных данных аккаунтов пока нет.',
      },
      credentialSourceNames: {
        file: 'Файл',
        memory: 'Память',
        db: 'База данных',
        unknown: 'Неизвестный источник',
      },
      issues: {
        title: 'Состояние загрузки данных',
        description: 'Показывает, полностью ли доступны данные панели и возможности runtime.',
        requestFailed: 'Запрос не выполнен: {{status}}',
        unavailableCapability: 'Не предоставляется этим runtime',
      },
      issueScopes: {
        latestVersion: 'Последняя версия',
        clientKeys: 'Клиентские ключи',
        authFiles: 'Учетные данные аккаунтов',
        models: 'Доступные модели',
        topology: 'Топология кластера',
        nodes: 'Узлы',
        usageOverview: 'Usage overview',
        users: 'Пользователи',
        gemini: 'Gemini',
        interactions: 'Google Interactions',
        claude: 'Claude',
        codex: 'Codex',
        xai: 'xAI',
        vertex: 'Vertex',
        openaiCompatibility: 'OpenAI',
      },
    },
    providersPage: {
      acp: {
        plugin: 'Плагин ACP',
        modelCount_one: 'Опубликована {{count}} модель',
        modelCount_few: 'Опубликовано {{count}} модели',
        modelCount_many: 'Опубликовано {{count}} моделей',
        modelCount_other: 'Опубликовано {{count}} модели',
        modelsFor: 'Модели плагина {{provider}}',
        publicModel: 'Публичный ID модели',
        billingModel: 'ID для тарификации',
        rule: 'Правило цены',
        priceAction: 'Цена',
        priceFor: 'Задать цену для {{model}}',
        catalogError: 'Не удалось загрузить каталог плагинов ACP.',
        priceError: 'Не удалось загрузить правила цен моделей.',
        loading: 'Загрузка каталога плагинов ACP…',
        unpublished: 'В текущем каталоге нет моделей ACP с данными для тарификации.',
        status: {
          direct: 'Для модели',
          inherited: 'Общее правило',
          disabled: 'Отключено',
          none: 'Нет правила',
          unavailable: 'Нет данных',
          loading: 'Загрузка',
        },
      },
      vertex: {
        title: 'Параметры выполнения Vertex',
        key: 'Текущий ключ',
        group: 'Настройки группы',
        groupHint:
          'Ключей в группе — {{count}}. Каждый ключ наследует параметры, для которых у него нет своих значений.',
        credentialProtocol: 'Протокол ключа',
        modelProtocol: 'Протокол модели',
        protocolHint:
          'В режиме «Авто» модель использует протокол ключа. Если оба значения автоматические, маршрут выбирает CPA.',
        location: 'Регион OpenAPI',
        interactions: 'Запросы Interactions',
        nativeInteractions: 'Нативный Interactions',
        bridge: 'Преобразование протокола',
        cpaDefault: 'По умолчанию в CPA (преобразование)',
        inherit: 'Как в группе ({{value}})',
      },
      pool: {
        groupSize: 'Ключей в группе — {{total}}.',
        group: 'Пул соединений группы',
        key: 'Пул соединений этого ключа',
        inherit: 'Как в группе',
        unconfigured: 'Не настроен',
        on: 'Включить пул',
        off: 'Отключить пул',
        parameters: 'Переопределить отдельные поля',
        forceOn: 'Включить для этого ключа',
        optOut: 'Отключить для этого ключа',
        groupHint:
          'Настройка действует для всех ключей, наследующих её в этой группе. CPA повторно использует соединения отдельно для каждого ключа.',
        defaults:
          'Пустые поля используют значения CPA по умолчанию — 300 секунд и 2 простаивающих соединения на узел.',
        keyHint:
          'Пустые поля наследуют значения группы. Если в группе значение не задано, применяется значение CPA по умолчанию.',
        defaultOptIn:
          'Если пул группы не настроен, переопределение полей включает пул для этого ключа.',
        nonpositive:
          'Нулевое или отрицательное значение в любом поле отключает повторное использование соединений.',
        timeout: 'Тайм-аут простоя',
        maxIdle: 'Максимум простаивающих соединений на узел',
        unsupported:
          'Формат настройки пула от Home не распознан. При сохранении исходное значение сохранится.',
        invalidTimeout: 'Введите длительность, например 45s, 1m30s или 0.',
        invalidCount: 'Введите целое число в допустимом диапазоне.',
        invalidSettings: 'Проверьте выделенные поля пула соединений.',
      },
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Модельные ключи загружаются из Management API. Подключите runtime перед просмотром или изменением ключей модельных сервисов.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить данные поставщиков моделей',
        description: 'Проверьте management endpoint, key и маршруты поставщиков моделей.',
        retry: 'Повторить',
      },
      actions: {
        new: 'Новый модельный ключ',
        create: 'Создать',
        save: 'Сохранить',
        cancel: 'Отмена',
        view: 'Открыть',
        edit: 'Изменить',
        enable: 'Включить',
        disable: 'Отключить',
        delete: 'Удалить',
      },
      categories: {
        title: 'Поставщики моделей',
        activeCount: '{{active}} / {{total}} активных',
        issue: 'Есть проблема',
      },
      providerNames: {
        gemini: 'Gemini',
        interactions: 'Google Interactions',
        claude: 'Claude',
        codex: 'Codex',
        xai: 'xAI',
        meta: 'Meta',
        vertex: 'Vertex',
        openaiCompatibility: 'OpenAI',
      },
      table: {
        description: 'Route: {{route}}',
        filterPlaceholder: 'Фильтр модельных ключей',
        empty: 'Нет модельных ключей для текущего поставщика моделей и фильтра.',
        providerIssue: 'Этот маршрут поставщика моделей вернул проблему',
        providerUnsupported: 'Этот runtime не поддерживает маршрут поставщика моделей',
        unsupportedTitle: 'Поставщик моделей не поддерживается этим runtime',
        unsupportedDescription:
          'Подключитесь к Home backend с необходимым маршрутом Management API.',
        key: 'Key / identity',
        baseUrl: 'Base URL',
        prefix: 'Prefix',
        models: 'Модели',
        status: 'Статус',
        actions: 'Действия',
        modelSummary: '{{models}} моделей · {{headers}} headers',
      },
      modelCatalog: {
        title: 'Справочник доступных моделей',
        description:
          'Модельные определения для {{provider}} только для чтения. Смена справочного канала обновляет только этот список. Она не меняет поставщика моделей или модельные ключи выше.',
        standaloneDescription:
          'Модельные определения для справочного канала {{channel}} только для чтения. Смена канала обновляет только этот список. Она не меняет поставщика моделей или модельные ключи выше.',
        summaryTitle: 'Справочник доступных моделей',
        summaryCount: '{{count}} моделей',
        summaryError: 'Ошибка загрузки',
        loading: 'Загрузка',
        openAction: 'Открыть модели',
        retry: 'Повторить',
        channelLabel: 'Справочный канал',
        filterPlaceholder: 'Фильтр моделей',
        updatedAt: 'Обновлено {{time}}',
        notLoaded: 'Не загружено',
        empty: 'Нет model definitions для текущего channel и фильтра.',
        errorTitle: 'Не удалось загрузить каталог моделей',
        contextLength: 'Контекст {{value}}',
        maxCompletionTokens: 'Output {{value}}',
        modalities: 'Input {{value}}',
        thinking: 'Thinking {{value}}',
        channels: {
          gemini: 'Gemini',
          'gemini-interactions': 'Google Interactions',
          claude: 'Claude',
          codex: 'Codex',
          vertex: 'Vertex',
          aistudio: 'AI Studio',
          kimi: 'Kimi',
          antigravity: 'Antigravity',
          copilot: 'GitHub Copilot',
          devin: 'Devin',
          xai: 'xAI',
          meta: 'Meta',
        },
      },
      status: {
        active: 'Активно',
        enabled: 'Включено',
        disabled: 'Отключено',
        none: 'Нет',
        notSet: 'Не задано',
        inherited: 'Наследовать глобальный',
        notAvailable: 'Н/Д',
      },
      detail: {
        title: 'Детали модельного ключа',
        empty: 'Выберите модельный ключ или создайте новую запись.',
        metadataTitle: 'Дополнительные метаданные',
        statusActionTitle: 'Статус модельного ключа',
        enableDescription: 'Включите модельный ключ, чтобы вернуть его в upstream scheduling.',
        disableDescription:
          'Отключите модельный ключ, чтобы убрать его из upstream request scheduling.',
        fields: {
          identifier: 'Идентификатор',
          authIndex: 'Индекс учетных данных',
          baseUrl: 'Base URL',
          proxyUrl: 'Proxy URL',
          prefix: 'Prefix',
          models: 'Модели',
          headers: 'Headers',
          excludedModels: 'Исключенные модели',
          apiKeyEntries: 'Записи API-ключей',
          priority: 'Приоритет',
          requestRetry: 'Раунды повторов запроса',
          disableCooling: 'Отключить cooling',
          websockets: 'WebSocket',
        },
      },
      form: {
        apiKeyEntryLabel: 'Ключ {{index}}',
        claudeFingerprintProfileHint:
          'Оставьте пустым, чтобы использовать профиль вызывающего клиента.',
        claudeRebuildMidSystemMessageHint: 'Перестраивать сообщения system внутри диалога.',
        claudeNativeToolSearchHint:
          'Разрешить нативный поиск инструментов для этого сервера. Требуется глобальная настройка Claude tool-search.',
        claudeExperimentalCchSigningHint:
          'Настройка совместимости; для поддерживаемых прямых подключений подпись выполняется автоматически.',
        modelIsCompatHint: 'Сохранять блоки рассуждений с пустыми подписями.',
        modelSupportConfigUpdateHint: 'Разрешить Responses configuration_update для этой модели.',
        modelImageSupportHint: 'Отмечать эту модель как модель изображений в каталоге.',
        modelUseMaxCompletionTokensHint:
          'Отправлять серверу max_completion_tokens вместо max_tokens.',
        modelThinkingDisableType: 'Значение Claude thinking.type при отключении',
        modelThinkingDisableHint:
          'Пустое поле означает disabled. Для таких моделей, как claude-sonnet-5-5, используется between_tools.',
        modelThinkingEnabled: 'Переопределить возможности рассуждения',
        modelThinkingHint:
          'Если выключено, используются настройки сервера. Если включено — только возможности, заданные ниже.',
        requestScopedErrorAction: 'Действие',
        requestScopedErrorRegex: 'Регулярные выражения (по одному в строке)',
        createEyebrow: 'Новый модельный ключ',
        editEyebrow: 'Изменить модельный ключ',
        name: 'Имя поставщика моделей',
        apiKey: 'Ключ модельного сервиса',
        apiKeyCreatePlaceholder: 'Вставьте ключ модельного сервиса',
        apiKeyEditPlaceholder: 'Оставьте пустым, чтобы сохранить текущий ключ',
        baseUrl: 'Base URL',
        baseUrlRequiredHint:
          'Для Codex, xAI и OpenAI-compatible providers требуется Base URL. Backend игнорирует записи с пустым Base URL.',
        proxyUrl: 'Proxy URL',
        directProxyAction: 'Указать direct',
        prefix: 'Model prefix',
        priority: 'Приоритет',
        weight: 'Вес (Weight)',
        requestRetry: 'Раунды повторов запроса',
        requestRetryPlaceholder: 'Оставьте пустым для глобального, 0 для отключения доп. раундов',
        requestRetryHint:
          'Количество дополнительных раундов повторных попыток после сбоя всех учетных данных в начальном раунде. 0 отключает дополнительные раунды; пустое или отрицательное значение наследует глобальную настройку.',
        disabled: 'Отключено',
        disabledHint: 'Отключенная запись не используется для upstream requests.',
        disableCooling: 'Отключить cooling',
        disableCoolingHint:
          'Пропускать обычные паузы для этих учётных данных. Ошибка с признаком force_cooldown всё равно вызывает паузу.',
        disableCoolingModeInherit: 'Наследовать глобальный',
        disableCoolingModeEnabled: 'Включено (отключить cooling)',
        disableCoolingModeDisabled: 'Выключено (разрешить cooling)',
        websockets: 'Поддержка WebSocket',
        websocketsHint:
          'Для Codex, xAI и Meta. Использует upstream WebSocket transport для downstream WebSocket requests.',
        codexOptionsSection: 'Параметры Codex',
        disableCodexCloaking: 'Отключить Codex cloaking',
        disableCodexCloakingHint: 'Отключает маскировку запросов по умолчанию для Codex.',
        alphaSearch: 'Alpha Search',
        alphaSearchHint: 'Включить поддержку Alpha Search для этой записи Codex.',
        supportPromptCacheKey: 'Поддержка prompt_cache_key',
        supportPromptCacheKeyHint:
          'Передавать prompt_cache_key в этот OpenAI-compatible upstream endpoint.',
        apiKeyEntriesSection: 'Дополнительные ключи API (keys[])',
        apiKeyEntriesHint:
          'Настройте несколько upstream-ключей, индивидуальные proxy URL и веса балансировки для этого OpenAI-compatible провайдера.',
        addApiKeyEntry: 'Добавить ключ',
        removeApiKeyEntry: 'Удалить ключ',
        claudeOptionsSection: 'Параметры Claude',
        claudeRebuildMidSystemMessage: 'Перестраивать промежуточные system-сообщения',
        claudeNativeToolSearch: 'Нативный Tool Search',
        claudeExperimentalCchSigning: 'Экспериментальная подпись CCH',
        claudeFingerprintProfile: 'Профиль отпечатка (Fingerprint Profile)',
        cloakSection: 'Cloak configuration',
        cloakHint: 'Только Claude. Настройка request cloaking и обработки sensitive words.',
        cloakMode: 'Cloak mode',
        cloakStrict: 'Strict mode',
        cloakStrictHint: 'Применяет более строгие правила для cloaked requests.',
        cloakCacheUserId: 'Cache user ID',
        cloakCacheUserIdHint: 'Разрешает backend кэшировать user identity для cloaked requests.',
        cloakSensitiveWords: 'Sensitive words',
        modelsSection: 'Пользовательские модели',
        modelsHint:
          'Свяжите upstream model ID с клиентскими alias. Результаты из endpoint можно добавить здесь.',
        modelName: 'Model ID',
        modelAlias: 'Alias',
        modelDisplayName: 'Отображаемое имя',
        modelDisplayNamePlaceholder: 'Читаемое имя в каталоге моделей',
        modelForceMapping: 'Принудительное отображение response model',
        modelForceMappingHint: 'Переписывает поле модели в upstream response в клиентский alias.',
        modelAdvancedToggle: 'Расширенные параметры модели',
        modelMaxContextLength: 'Макс. длина контекста (max-context-length)',
        modelIsCompat: 'Режим совместимости (is-compat)',
        modelSupportConfigUpdate:
          'Поддержка обновления конфигурации (support-configuration-update)',
        modelUseMaxCompletionTokens: 'Использовать max_completion_tokens',
        modelInputModalities: 'Входные модальности (через запятую)',
        modelOutputModalities: 'Выходные модальности (через запятую)',
        modelThinkingLevels: 'Уровни рассуждения',
        modelThinkingMin: 'Мин. бюджет Thinking',
        modelThinkingMax: 'Макс. бюджет Thinking',
        modelThinkingZeroAllowed: 'Разрешить нулевой Thinking (zero-allowed)',
        modelThinkingDynamicAllowed: 'Разрешить динамический Thinking (dynamic-allowed)',
        modelImageSupport: 'Модель изображений',
        modelImageAspectRatio: 'Разрешить aspect-ratio',
        modelImageSize: 'Разрешить image-size',
        addModel: 'Добавить модель',
        removeModel: 'Удалить модель',
        excludedModels: 'Исключенные модели',
        excludedModelsHint: 'Один model ID на строку, либо разделяйте model ID запятыми.',
        requestScopedErrorsSection: 'Правила ошибок на уровне запроса (request-scoped-errors)',
        requestScopedErrorsHint:
          'Сопоставляйте HTTP-статус и любую из подстрок или регулярных выражений. Действие определяет повторы и охлаждение.',
        addRequestScopedError: 'Добавить правило',
        removeRequestScopedError: 'Удалить правило',
        requestScopedErrorCode: 'HTTP-код',
        requestScopedErrorKeywords: 'Подстроки (по одной в строке)',
        headersSection: 'Request Headers',
        headersHint: 'Добавьте upstream request headers для этого модельного ключа.',
        headerName: 'Имя Header',
        headerValue: 'Значение Header',
        addHeader: 'Добавить Header',
        removeHeader: 'Удалить Header',
        validation: {
          modelOptionsInvalid:
            'Длина контекста должна быть положительным целым числом, бюджеты рассуждения — неотрицательными целыми; минимум не должен превышать максимум.',
          nameRequired: 'Введите имя поставщика моделей перед сохранением.',
          apiKeyRequired: 'Введите ключ модельного сервиса перед сохранением.',
          baseUrlRequired:
            'Введите Base URL перед сохранением. Codex, xAI и OpenAI-compatible providers не могут использовать пустой Base URL.',
          modelNameRequired:
            'Введите model ID, если заданы alias, отображаемое имя или принудительное отображение.',
          modelMaxContextInvalid:
            'Максимальная длина контекста модели должна быть положительным целым числом.',
          modelThinkingBudgetInvalid: 'Значения бюджета Thinking должны быть целыми числами.',
          headerNameRequired: 'Введите имя Header, если задано значение Header.',
          requestRetryInvalid:
            'Количество раундов повторов должно быть неотрицательным целым числом.',
          weightInvalid: 'Вес должен быть целым числом от 0 до 1000000.',
          proxyUrlInvalid: 'Proxy URL должен быть корректным URL http/https/socks5 или direct.',
          requestScopedErrorInvalid:
            'Укажите положительный HTTP-статус и хотя бы одну подстроку или регулярное выражение.',
        },
      },
      discovery: {
        title: 'Получить удаленные модели',
        description: 'Импорт model ID из upstream list.',
        openButton: 'Получить модели',
        reload: 'Получить заново',
        authStatusLabel: 'Источник auth',
        baseUrlStatusLabel: 'Endpoint списка моделей',
        authStatus: {
          apiKey: 'Используется model service key выше',
          savedCredential: 'Используется сохраненная учетная запись',
          header: 'Используется request Header',
          missing: 'Не задано',
        },
        baseUrlStatus: {
          ready: 'Base URL задан',
          default: 'Используется официальный default endpoint',
          missing: 'Base URL не задан',
        },
        disabledReason: {
          apiKeyAndBaseUrlRequired: 'Нет ключа и Base URL',
          apiKeyRequired: 'Нет model service key',
          baseUrlRequired: 'Нет Base URL',
        },
        searchPlaceholder: 'Поиск моделей',
        loading: 'Получение моделей...',
        networkError:
          'Запрос списка моделей не вернул читаемый ответ. Проверьте backend /api-call, состояние gateway или CORS headers в error responses.',
        empty: 'Доступные модели не найдены.',
        notLoaded: 'Модели еще не загружены.',
        selectAll: 'Выбрать текущие результаты',
        clearAll: 'Очистить выбор',
        selectedCount: 'Выбрано {{selected}} / {{total}}',
        alreadyAdded: 'Добавлено',
        close: 'Свернуть',
        apply: 'Добавить модели: {{count}}',
        validation: {
          apiKeyAndBaseUrlRequired:
            'Перед получением моделей введите model service key выше и Base URL.',
          apiKeyRequired: 'Перед получением моделей введите model service key выше.',
          baseUrlRequired: 'Перед получением моделей введите Base URL.',
        },
      },
      connectivity: {
        testModel: 'Тестовая модель',
        testModelSearchPlaceholder: 'Найдите модель или введите model ID',
        testModelAutoOption: 'Авто: использовать первую custom model',
        testModelSearchEmpty: 'Совпадений нет. Можно ввести model ID вручную.',
        testModelHint: 'Отправляет один connectivity request. Форма не сохраняется.',
        test: 'Тест',
        success: 'Connectivity test passed.',
        networkError:
          'Тестовый запрос не вернул читаемый ответ. Проверьте backend /api-call, gateway status или CORS headers.',
        validation: {
          apiKeyAndBaseUrlRequired: 'Перед тестом введите model service key и Base URL.',
          apiKeyRequired: 'Перед тестом введите model service key.',
          baseUrlRequired: 'Перед тестом введите Base URL.',
          modelRequired: 'Перед тестом введите test model или добавьте хотя бы одну custom model.',
        },
      },
      delete: {
        title: 'Удалить модельный ключ?',
        confirm: 'Удалить модельный ключ "{{name}}"?',
      },
      toast: {
        created: 'Ключ модели создан.',
        updated: 'Ключ модели обновлен.',
        deleted: 'Ключ модели удален.',
        statusUpdated: 'Статус ключа модели обновлен.',
      },
    },
    upstreamPage: {
      header: {
        title: 'Апстримы',
      },
      tabs: {
        label: 'Разделы апстримов',
        accounts: 'Учётные данные',
        providers: 'Поставщики моделей',
      },
      sync: {
        action: 'Синхронизировать',
        syncing: 'Синхронизация',
        queued: 'В очередь сбора квоты добавлено учётных данных: {{count}}.',
        updated: 'Обнаружены новые результаты активной проверки, снапшоты квоты обновлены.',
        pending: 'Сбор квоты может продолжаться в фоне; страница будет обновляться автоматически.',
        notQueued: 'Новое задание не добавлено. Читается текущее состояние.',
        credentialPending:
          'Новый результат сбора пока недоступен. Страница продолжит периодически обновляться.',
        credentialPartial:
          'Квота обновлена, но часть информации получить не удалось. Откройте сведения об учётных данных.',
        credentialUpdated: 'Квота обновлена.',
        credentialQueued: 'Сбор квоты для {{name}} поставлен в очередь.',
        unavailable:
          'Бэкенд пока не поддерживает запуск сбора квоты; вместо этого снапшоты были перечитаны.',
      },
      summary: {
        accounts: 'Учётные данные',
        accountsMeta: '{{active}} активных · {{disabled}} отключено · {{unavailable}} недоступно',
        providerKeys: 'Ключи поставщиков',
        attention: 'Требуют внимания',
        attentionHint: 'Показать учётные данные с квотой, требующей внимания',
        websockets: 'WebSocket включён',
        websocketsHint: 'Codex / xAI (Grok)',
        pending: 'Загрузка',
        unsupported: 'Не поддерживается',
      },
      quota: {
        actions: {
          collect: 'Собрать квоту',
          refresh: 'Собрать снова',
          retry: 'Повторить сбор',
          collecting: 'Сбор квоты',
          disabled: 'Включите учётные данные для сбора квоты',
          unsupported: 'Этот тип учётных данных не поддерживает сбор квоты',
          unavailable: 'Бэкенд не поддерживает активный сбор',
        },
        updatedAt: 'Квота обновлена: {{time}}',
        metaAuthorizationRequired:
          'В учётных данных отсутствует информация авторизации для запроса квоты Meta. Повторно импортируйте учётные данные с полной информацией авторизации.',
        notCollected: 'Не собрано',
        snapshotMiss: 'Не загружено',
        snapshotMissHint:
          'Эти учётные данные не входят в загруженный список снапшотов. Откройте сведения о квоте для чтения текущего состояния.',
        unsupported: 'Запрос не поддерживается',
        unsupportedHint:
          'Сбор квоты недоступен для этого типа учётных данных (обычно для API-ключей поставщика).',
        collectFailed: 'Ошибка сбора',
        daily: 'Дневной лимит',
        weekly: 'Неделя',
        monthly: 'Месяц',
        monthlyCredits: 'Месячные кредиты',
        onDemand: 'По требованию',
        onDemandEnabled: 'Включено',
        onDemandUnknown: 'Не предоставлено',
        onDemandDisabled: 'Отключено',
        xai: {
          usageBreakdown: 'Распределение использования (общая квота)',
          productUsage: 'Использование {{product}}',
          usageUnavailable: 'Данные об использовании недоступны от xAI',
          usageSummary: 'По продуктам ({{count}})',
        },
        remaining: 'Остаток',
        moneyRemaining: '{{remaining}} / {{limit}}',
        summary: {
          plan: '{{name}} тариф',
          subscriptionExpiry: 'Окончание подписки',
          subscriptionExpiresAt: 'Окончание подписки: {{time}}',
          historical: 'Нужен новый сбор',
          statusHint:
            'Состояние учитывает все периоды квоты, включая скрытые в сводке. Оно не подтверждает текущую доступность учётных данных.',
          viewAll: 'Детали квоты ({{count}} периодов)',
          viewDetails: 'Подробности',
          viewAllShort: 'Все {{count}}',
          viewDetailsShort: 'Детали',
          windowCount: 'Окон квоты: {{count}}',
          sharedProducts: 'Общая квота для {{count}} продуктов',
          updating: 'Сбор данных',
          partial: 'Неполный сбор',
          historicalDescription:
            'Срок актуальности собранных значений истёк. Повторите сбор. Цвет индикаторов по-прежнему отражает остаток квоты на момент наблюдения.',
          retainedDescription:
            'Этот запрос не обновил данные. Сохранены последние достоверные значения.',
          partialDescription:
            'Часть информации не удалось обновить. Полученные данные квоты доступны; остальные могут относиться к предыдущему наблюдению.',
          technicalDetails: 'Технические сведения',
          originalError: 'Исходная ошибка провайдера',
          errorCode: 'Код ошибки',
          httpStatus: 'Статус HTTP',
          requestId: 'ID запроса',
          errorTime: 'Время ошибки',
          quotaStatus: 'Последнее состояние квоты',
          freshness: 'Актуальность данных',

          noData: 'Данных пока нет',
          unknownHint:
            'Состояние квоты не подтверждено. Проверьте собранные данные в подробностях.',
          historicalHint:
            'Срок актуальности этих значений истёк. Повторите сбор квоты для обновления.',
          noDataHint:
            'Достоверных значений квоты пока нет. Состояние сбора доступно в подробностях.',
          observedAgo: 'Собрано {{time}}',
          observedAtHint: 'Время сбора: {{time}}',
          queryScope: 'Это результат запроса квоты, а не результат обращения к модели.',
          queryIssueHint: 'О запросе квоты',
          queryIssueLabel: '{{reason}}. Показать пояснение',

          model: 'Модель',
          scope: 'Группа квот',
          account: 'Аккаунт',
          unlimited: 'Без ограничений',
          periodUnavailable:
            'Значение квоты {{group}} за {{period}} пока недоступно. Откройте подробности.',
          nextReset: 'Сброс {{time}}',
          resetUnconfirmed: 'Время сброса: нет',
          resetHint: 'Время сброса: {{time}}',
          pastResetHint: 'Записанное время сброса прошло: {{time}}',
          validUntil: 'Эти данные были актуальны до {{time}}.',

          detailReadLabel: 'Периоды квоты',
          detailReadFailed: 'Часть сведений не загружена',

          validUntilLabel: 'Актуальны до',

          labels: 'Метки квоты',
          queryFailed: 'Ошибка запроса квоты',
          collectingHint:
            'Идёт сбор актуальной квоты. Прежние значения сохраняются до получения достоверного результата.',
          unsupportedHint: 'Этот тип учётных данных не поддерживает запрос квоты.',
          capabilityAbsentHint: 'Подключённый сервер не предоставляет чтение снимков квоты.',
          readFailed: 'Ошибка чтения квоты',
          readFailedHint:
            'Не удалось прочитать актуальные записи квоты. Синхронизируйте данные или откройте подробности для повтора.',
          recordMissing: 'Нет записи квоты',
          recordMissingHint:
            'В списке нет записи квоты этих учётных данных. Откройте подробности для чтения.',
          notCollectedHint: 'Данные квоты ещё не собраны. Нажмите «{{action}}» для получения.',
          resetUnknownHint: 'Время сброса недоступно',
          observedUnknown: 'Время сбора неизвестно',
          noCollectionResult: 'Нет результата сбора',
          notYetCollected: 'Ещё не собрано',
          noCollectionResultHint: 'Последняя попытка: {{time}}',
          hiddenRisk: {
            low: 'Есть другой период с низкой квотой',
            exhausted: 'Есть другой период с исчерпанной квотой',
          },

          historicalReadOnlyHint:
            'Срок актуальности данных истёк. Показаны значения прежнего сбора.',
          notCollectedReadOnlyHint: 'Достоверных результатов сбора квоты пока нет.',
        },
        errors: {
          authorization: {
            title: 'Нет доступа к квоте',
            description:
              'Авторизация этого запроса квоты не прошла. Проверьте доступ учётных данных к интерфейсу квоты.',
          },
          rateLimited: {
            title: 'Запросы квоты ограничены',
            description: 'Провайдер ограничил частоту запросов квоты. Повторите сбор позже.',
          },
          clientOutdated: {
            title: 'Для запроса квоты нужно обновление',
            description:
              'Сервис требует более новую версию клиента. Обновите сервер Home и повторите сбор квоты.',
          },
          invalidResponse: {
            title: 'Неполный ответ квоты',
            description: 'Интерфейс квоты не вернул полные пригодные данные. Повторите сбор позже.',
          },
          missingAuthorization: {
            title: 'Нет разрешения на квоту',
            description:
              'Этим учётным данным не хватает разрешения на запрос квоты Meta. Проверьте права доступа.',
          },
          missingToken: {
            title: 'Нет данных авторизации для запроса квоты',
            description:
              'В учётных данных нет необходимых данных авторизации. Обновите учётные данные и повторите сбор квоты.',
          },
          unavailable: {
            title: 'Квота не прочитана',
            description:
              'Не удалось прочитать интерфейс квоты. Проверьте права запроса или состояние провайдера.',
          },
          unknown: {
            title: 'Запрос квоты не удался',
            description:
              'Не удалось получить актуальную квоту. Технические сведения доступны в подробностях квоты.',
          },
        },
        truncated:
          'Список квот загружает первые {{count}} учётных данных по риску. Для остальных откройте сведения о квоте.',
        antigravity: {
          gemini: 'Gemini',
          thirdParty: 'Claude + GPT',
          upgrading: 'Квота Antigravity обновляется до сгруппированного формата.',
          legacy:
            'Сохранённая квота Antigravity имеет старый или неизвестный формат. Запустите сбор повторно.',
        },
        claude: {
          resetCreditsUnavailable: 'Число оставшихся сбросов лимитов недоступно в этом наблюдении.',
          resetCredits: 'Оставшиеся сбросы лимитов',
          remainingResets: 'Осталось: {{count}}',
          resetCreditsHint:
            'Оставшиеся сбросы по данным провайдера, без истёкших и приостановленных. Возможность использовать сброс сейчас зависит от текущих лимитов.',
        },
        codex: {
          resetCredits: 'Кредиты сброса лимита',
          availableResetCredits: 'Доступно: {{count}}',
          resetCredit: 'Кредит сброса {{index}}',
          expiresAt: 'Истекает {{time}}',
          resetCreditDetailsUnavailable:
            'Для ещё {{count}} кредитов сброса нет данных о сроке действия.',
          noResetCredits: 'Доступных кредитов сброса лимита сейчас нет.',
          observedAt: 'Данные на {{time}}',
        },
        status: {
          healthy: 'Квота в норме',
          low: 'Низкая квота',
          exhausted: 'Квота исчерпана',
          unknown: 'Квота не подтверждена',
          error: 'Запрос квоты не удался',
          unsupported: 'Не поддерживается',
        },
        freshness: {
          fresh: 'Актуально',
          stale: 'Устарело',
          never: 'Не собиралось',
        },
        source: {
          response_header: 'Response header',
          active_probe: 'Активная проверка',
          mixed: 'Смешанные источники',
          none: 'Нет источника',
        },
        collection: {
          idle: 'Ожидает сбора',
          collecting: 'Backend собирает данные',
          success: 'Сбор выполнен',
          partial: 'Собрано частично',
          failed: 'Ошибка сбора',
          unsupported: 'Сбор не поддерживается',
        },
        common: {
          notAvailable: 'Нет данных',
        },
        window: {
          labels: {
            usage: 'Использование',
          },
          period: {
            day: 'Ежедневно',
            week: 'Еженедельно',
            month: 'Ежемесячно',
          },
          unknownPeriod: 'Неизвестный период',
          resetAt: 'Время сброса',
          observedAt: 'Наблюдение окна',
        },
        detail: {
          loading: 'Загрузка полных сведений о квоте',
          loadError: 'Полные сведения не загружены; показан снимок из списка',
          collection: 'Сведения о сборе',
          collectionStatus: 'Статус сбора',
          source: 'Источник данных',
          observedAt: 'Последнее наблюдение',
          lastAttemptAt: 'Последняя попытка сбора',
          nextProbeAt: 'Следующая активная проверка',
          consecutiveFailures: 'Ошибок подряд',
          lastError: 'Последняя ошибка сбора',
          noWindowsTitle: 'Нет окон квоты',
        },
        noWindows: 'Нет окон квоты',
      },
      quotaChips: {
        attention: 'Только проблемы с квотой',
        ws: 'Только с включённым WebSocket',
      },
      drawer: {
        tabs: {
          label: 'Разделы данных',
          overview: 'Обзор',
          metadata: 'Метаданные',
          quota: 'Квота',
          concurrency: 'Параллельность',
          models: 'Модели',
          danger: 'Опасная зона',
        },
        metadata: {
          priorityPlaceholder: 'например, 10 или -1',
          priorityHint: 'Только целые числа; большее значение повышает приоритет планирования.',
          enableTitle: 'Включить учётные данные',
        },
        danger: {
          downloadTitle: 'Скачать JSON учётных данных',
          downloadDescription: 'Экспорт текущего файла учётных данных. Храните в секрете.',
          deleteTitle: 'Удалить учётные данные',
          deleteDescription: 'Удаление необратимо. Действуйте осторожно.',
        },
        actions: {
          editMetadata: 'Изменить метаданные',
          viewQuota: 'Показать квоту',
        },
        quota: {
          unavailableTitle: 'Детали квоты не поддерживаются',
          unavailableDescription:
            'Management API не предоставляет детали снапшотов квоты; показаны только сводки списка.',
          readOnlyNote:
            'Просмотр снапшотов не запускает проверки апстрима. Кнопки сбора и обновления запрашивают новую квоту.',
        },
      },
    },
    credentialsPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Credentials загружаются из Management API. Подключите runtime перед просмотром OAuth и file-backed ресурсов.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить credentials',
        description: 'Проверьте management endpoint, key и auth-files route.',
        retry: 'Повторить',
      },
      actions: {
        addCredential: 'Добавить credential',
        detail: 'Открыть',
        save: 'Сохранить метаданные',
        viewModels: 'Показать модели',
        reloadModels: 'Обновить',
        download: 'Скачать',
        clearCooldown: 'Сбросить охлаждение',
        clearCooldownFor: 'Сбросить охлаждение для {{name}}',
        collectQuota: 'Собрать квоту',
        collectQuotaFor: 'Собрать квоту для {{name}}',
        delete: 'Удалить',
      },
      filters: {
        status: 'Статус',
        provider: 'Поставщик моделей',
        allProviders: 'Все поставщики моделей',
        quickFilters: 'Фильтры учётных данных',
        resultCount: 'Показано: {{visible}} из {{total}}',
        clear: 'Сбросить фильтры',
      },
      statusFilters: {
        all: 'Все credentials',
        active: 'Активные',
        disabled: 'Отключенные',
        unavailable: 'Недоступные',
      },
      create: {
        title: 'Добавить account credential',
        description:
          'Выберите вход, загрузку или импорт. Новые credentials появятся в списке ресурсов.',
        modes: {
          oauth: 'OAuth вход',
          upload: 'Загрузка JSON',
          vertex: 'Импорт Vertex',
        },
      },
      oauth: {
        startLogin: 'Создать ссылку авторизации',
        authorizationLinkTitle: 'Ссылка авторизации создана',
        authorizationLinkDescription:
          'Сначала скопируйте ссылку в нужный браузер или профиль аккаунта. Открывайте ее здесь только если этот браузер подходит для авторизации.',
        authorizationLink: 'Ссылка авторизации',
        copyAuthorizationLink: 'Скопировать ссылку',
        openAuthorizationLink: 'Открыть ссылку',
        userCode: 'Код устройства',
        userCodeDescription: 'Введите этот код на странице авторизации, когда он будет запрошен.',
        copyUserCode: 'Скопировать код',
        pluginProviderHint: 'Создать account credential через вход плагина {{name}}.',
        pluginProvidersUnavailable:
          'Не удалось загрузить способы входа через плагины. Встроенные провайдеры по-прежнему доступны.',
        closureTitle: 'Статус авторизации и callback',
        closureDescription:
          'Вход запущен. Проверьте статус авторизации здесь или отправьте callback URL, если browser redirect не был обработан автоматически.',
        lastProvider: 'Последний поставщик',
        lastState: 'State',
        statusState: 'Токен статуса авторизации',
        statePlaceholder: 'OAuth state',
        statusNotChecked: 'Статус авторизации еще не проверялся.',
        checkStatus: 'Проверить статус',
        callbackProvider: 'Поставщик моделей',
        callbackState: 'Токен статуса callback',
        redirectUrl: 'Полный callback URL',
        xaiCallbackInput: 'Callback URL или код со страницы',
        xaiCallbackPlaceholder: 'Вставьте код, показанный Grok, или полный callback URL',
        authorizationCode: 'Authorization code',
        callbackError: 'Сообщение об ошибке',
        submitCallback: 'Отправить callback URL',
        callbackUnsupported:
          'Этот способ входа завершается через опрос статуса runtime и не требует ручного callback URL.',
        providerHints: {
          claude: 'Создать account credential через Claude OAuth.',
          codex: 'Создать account credential через Codex OAuth.',
          antigravity: 'Создать Google account credential через Antigravity OAuth.',
          kimi: 'Создать account credential для аккаунта kimi.com через Kimi device flow.',
          'kimi-ai': 'Создать account credential для аккаунта kimi.ai через Kimi device flow.',
          meta: 'Создать account credential через Meta device flow.',
          xai: 'Создать account credential через xAI/Grok OAuth.',
          devin: 'Создать account credential через Devin OAuth.',
        },
        statuses: {
          ok: 'Завершено',
          wait: 'Ожидание',
          error: 'Ошибка',
          unknown: 'Неизвестно',
        },
        validation: {
          stateRequired: 'Введите OAuth state.',
          callbackPayloadRequired:
            'Введите callback URL, authorization code или сообщение об ошибке.',
          xaiStateRequired: 'Сначала запустите вход xAI или введите полный callback URL со state.',
        },
        providers: {
          claude: 'Claude',
          codex: 'Codex',
          antigravity: 'Antigravity',
          kimi: 'Kimi (kimi.com)',
          'kimi-ai': 'Kimi (kimi.ai)',
          meta: 'Meta',
          xai: 'xAI / Grok',
          devin: 'Devin',
        },
      },
      vertex: {
        title: 'Импорт учетных данных Vertex',
        description: 'Загрузите ключ сервисного аккаунта для импорта учетных данных Vertex.',
        file: 'Ключ сервисного аккаунта Google Cloud',
        location: 'Регион Vertex',
        locationHint: 'Регион Google Cloud, используемый этими учетными данными.',
        import: 'Импортировать учетные данные Vertex',
        dropzone: {
          title: 'Выберите JSON-файл ключа',
          description: 'Нажмите, чтобы выбрать файл, или перетащите его сюда.',
          selected: '{{size}} · Нажмите или перетащите файл для замены',
          selectedStatus: 'Выбран файл {{name}}',
          importing: 'Импорт учетных данных Vertex',
          remove: 'Удалить выбранный файл',
        },
        fields: {
          status: 'Статус',
          projectId: 'ID проекта',
          email: 'Сервисный аккаунт',
          location: 'Регион',
          authFile: 'Файл учетных данных',
        },
        validation: {
          fileRequired: 'Выберите файл ключа сервисного аккаунта для импорта.',
        },
      },
      upload: {
        title: 'Загрузить credential JSON',
        description: 'Выберите файлы или перетащите JSON сюда. Можно выбрать несколько файлов.',
        resultsTitle: 'Результаты загрузки',
        summaryUploading: 'Обработано файлов: {{completed}} из {{total}}',
        summaryComplete: 'Успешно: {{success}}, с ошибкой: {{failed}}',
        retry: 'Повторить',
        retryFailed: 'Повторить ошибки',
        clearResults: 'Очистить результаты',
        removeResult: 'Удалить результат загрузки {{name}}',
        progressLabel: 'Прогресс загрузки {{name}}: {{progress}}%',
        states: {
          queued: 'Ожидает загрузки',
          uploading: 'Загрузка, {{progress}}%',
          success: 'Credential создан: {{name}}',
        },
        errors: {
          notJson: 'Файл должен иметь расширение .json.',
          emptyFile: 'JSON-файл пуст.',
          invalidJson: 'Некорректный синтаксис JSON.',
          unsupported: 'Формат credential не распознан.',
          unauthorized: 'Management Key не разрешает загружать credentials.',
          network: 'Не удалось подключиться к Management API.',
          server: 'Сервер не смог сохранить credential.',
        },
      },
      list: {
        title: 'Credential resources',
        filterPlaceholder: 'Поиск учётных данных',
        emptyTitle: 'Учётных данных пока нет',
        emptyDescription: 'Добавьте или импортируйте учётные данные для управления ими здесь.',
        filteredEmptyTitle: 'Нет подходящих учётных данных',
        filteredEmptyDescription: 'Измените условия или сбросьте все фильтры.',
        credential: 'Credential / аккаунт',
        quota: 'Квота',
        provider: 'Поставщик моделей',
        toggleStatus: 'Переключить статус credential {{name}}',
        enabled: 'Включено',
        inFlight: 'В работе',
        ws: 'WebSocket',
        cooling: 'Расписание охлаждения',
        priority: 'Приоритет',
        weight: 'Вес',
        actions: 'Действия',
      },
      inline: {
        saved: 'Сохранено.',
        websocketsLabel: 'Переключить WebSocket для {{name}}',
        websocketsUnsupported:
          'Настройка транспорта WebSocket доступна только для учётных данных Codex и xAI (Grok).',
        websocketsEnabled: 'Включён',
        websocketsDisabled: 'Выключен',
        websocketsUnknown: 'Неизвестно',
        websocketsMissing: 'Сервер не вернул настройку WebSocket для этих учётных данных.',
        notApplicable: 'Неприменимо',
      },
      bulk: {
        selectAll: 'Выбрать все credentials в текущем списке',
        selectOne: 'Выбрать credential {{name}}',
        selected: 'Выбрано credentials: {{count}}',
        selectedSummary: 'Включено: {{enabled}}, отключено: {{disabled}}',
        clearSelection: 'Снять выбор',
        enableSelected: 'Включить выбранные',
        disableSelected: 'Отключить выбранные',
        deleteSelected: 'Удалить выбранные',
        deleteTitle: 'Удалить выбранные credentials?',
        deleteConfirm: 'Удалить выбранные credentials: {{count}}?',
      },
      sourceNames: {
        file: 'Файл',
        memory: 'Память',
        db: 'База данных',
        unknown: 'Неизвестный источник',
      },
      status: {
        active: 'Активно',
        enabled: 'Включено',
        disabled: 'Отключено',
        unavailable: 'Недоступно',
        error: 'Ошибка учётных данных',
        unknown: 'Статус неизвестен',
        notSet: 'Не задано',
        inherited: 'Наследовать глобальный',
        notAvailable: 'Н/Д',
      },
      detail: {
        title: 'Детали credential',
        empty: 'Выберите учётные данные, чтобы посмотреть метаданные и доступные действия.',
        noModels: 'Для этого credential пока нет моделей.',
        modelsTitle: 'Доступные модели',
        modelsDescription: 'Запросить у runtime модели, доступные для этого credential.',
        modelCount: 'Загружено моделей: {{count}}.',
        fields: {
          provider: 'Поставщик моделей',
          type: 'Тип',
          source: 'Источник',
          account: 'Аккаунт',
          authIndex: 'Индекс учетных данных',
          path: 'Путь',
          size: 'Размер',
          priority: 'Приоритет',
          requestRetry: 'Раунды повторов запроса',
          websockets: 'Транспорт WebSocket',
          cooling: 'Расписание охлаждения',
          success: 'Успешно',
          failed: 'Ошибки',
          updatedAt: 'Обновлено',
          lastRefresh: 'Последний refresh',
          note: 'Заметка',
          prefix: 'Prefix',
          proxyUrl: 'Proxy URL',
          quotaStatus: 'Статус квоты',
        },
      },
      form: {
        proxyInherit: 'Наследовать прокси',
        metadataLoading: 'Загрузка метаданных учётных данных',
        headersIncomplete: 'Укажите имя и значение заголовка или удалите строку.',
        customFieldsInvalid:
          'Укажите корректный путь через точку. Идентификаторы учётных данных и параметры параллелизма нельзя изменять как метаданные.',
        customFieldsWarning:
          'Сохранение поля не гарантирует, что текущий провайдер его использует.',
        prefix: 'Prefix',
        proxyUrl: 'Proxy URL',
        proxyUrlDirectHint:
          'Поддерживаются URL http/https/socks5 или direct для прямого подключения в обход глобального прокси.',
        directProxyAction: 'Указать direct',
        priority: 'Приоритет',
        priorityInvalid: 'Приоритет должен быть целым числом.',
        weight: 'Вес (Weight)',
        weightHint:
          'Весовой коэффициент балансировки среди учетных данных с одинаковым приоритетом (0–1000000, пусто — по умолчанию).',
        weightInvalid: 'Вес должен быть целым числом от 0 до 1000000.',
        requestRetry: 'Раунды повторов запроса',
        requestRetryPlaceholder: 'Оставьте пустым для глобального, 0 для отключения доп. раундов',
        requestRetryHint:
          'Количество дополнительных раундов повторных попыток после сбоя всех учетных данных в начальном раунде. 0 отключает дополнительные раунды; пустое или отрицательное значение наследует глобальную настройку.',
        requestRetryInvalid:
          'Количество раундов повторов должно быть неотрицательным целым числом.',
        websockets: 'Транспорт WebSocket',
        websocketsHint:
          'Включает или отключает транспорт WebSocket к поставщику. Доступно для Codex и xAI (Grok).',
        usingApi: 'Использовать официальный API (using_api)',
        usingApiHint:
          'Если включено, используется официальный API xAI; если выключено — Grok CLI chat-proxy.',
        coolingSchedule: 'Расписание охлаждения',
        coolingScheduleHint:
          'Задайте политику обычных пауз для этих учётных данных или используйте глобальную настройку. Ошибка с признаком force_cooldown всё равно вызывает паузу.',
        coolingModeInherit: 'Наследовать глобальную политику',
        coolingModeEnabled: 'Участвовать в охлаждении (disable_cooling = false)',
        coolingModeDisabled: 'Отключить охлаждение (disable_cooling = true)',
        excludedModels: 'Исключенные модели (excluded_models)',
        excludedModelsPlaceholder: 'По одному model ID на строку или через запятую',
        excludedModelsHint:
          'Непустой список заменяет глобальные исключения OAuth. Очистите его, чтобы снова наследовать глобальные правила.',
        excludedModelsLoading: 'Загрузка моделей...',
        excludedModelsEmpty: 'Модели не исключены (выберите из списка)',
        excludedModelsSummary: 'Исключено: {{excluded}} · доступно: {{available}}',
        excludedModelsRulesSummary: 'Правил исключения: {{count}} (нажмите для загрузки списка)',
        excludedModelsUnavailable:
          'Список моделей для исключения недоступен для этих учётных данных. Правила можно изменить вручную ниже. Если используется старая версия Home, обновите её.',
        excludedModelsSearchPlaceholder: 'Поиск моделей...',
        excludedModelsSelectAll: 'Выбрать все',
        excludedModelsClear: 'Очистить',
        headersSection: 'Пользовательские заголовки (headers)',
        headersHint: 'HTTP-заголовки, добавляемые к upstream-запросам с этой учетной записью.',
        addHeader: 'Добавить Header',
        removeHeader: 'Удалить Header',
        headerNamePlaceholder: 'Имя Header',
        headerValuePlaceholder: 'Значение Header',
        headerNameRequired: 'Введите имя Header, если задано значение Header.',
        customFieldsSection: 'Дополнительные поля метаданных',
        customFieldsHint:
          'Чтение и запись произвольных полей в JSON учетных данных по путям через точку (например custom.flag или nested.config). Поддерживаются JSON-значения и строки.',
        addCustomField: 'Добавить поле',
        removeCustomField: 'Удалить поле',
        customFieldPathPlaceholder: 'Путь поля, напр. custom.field',
        customFieldValuePlaceholder: 'Значение (JSON или текст)',
        customFieldKeyRequired: 'Укажите путь поля, если задано значение.',
        note: 'Заметка',
      },
      concurrency: {
        observed: 'Наблюдается',
        admitted: 'Допущено',
        limit: 'Лимит',
        remaining: 'Свободные слоты',
        unlimited: 'Без ограничений',
        stale: 'Не удалось обновить данные in-flight. Показан последний успешный результат.',
        summaryLoadFailed: 'Не удалось загрузить данные in-flight: {{message}}',
        observationIncomplete:
          'Покрытие текущего CPA snapshot неполное. Наблюдаемое число запросов может быть занижено.',
        detailsTruncated:
          'Home сократил список запросов. Агрегированные значения in-flight остаются доступными.',
        paginationLimited:
          'Для этого представления недоступна стабильная snapshot-пагинация. Показаны только первые {{count}} in-flight запросов.',
        paginationPinned:
          'Страницы запросов закреплены за одним стабильным snapshot. Обновите список для получения текущих данных.',
        paginationExpired:
          'Срок действия стабильного snapshot запросов истёк. Обновите список перед загрузкой следующих запросов.',
        refreshSnapshot: 'Обновить запросы',
        notFullyEnforced: 'Часть наблюдаемых запросов пока не учтена авторитетным limiter.',
        enforcementUnknown:
          'Home пока не может подтвердить применение политики ко всем активным жизненным циклам CPA.',
        unavailable: 'Данные in-flight недоступны.',
        observationUnsupported:
          'In-flight snapshots не включены. Авторитетное состояние limiter и политики остаются доступными.',
        modelsTitle: 'Параллельность по моделям',
        modelsDescription:
          'Наблюдаемые значения поступают из полных CPA snapshots; допущенные запросы и свободные слоты — из авторитетного limiter.',
        noModels: 'Нет данных о параллельности моделей.',
        requestsTitle: 'Активные запросы',
        requestsDescription:
          'Показываются только request ID, нормализованная upstream-модель, тип запроса и время начала из последнего полного snapshot. Идентичность CPA и payload не раскрываются.',
        requestId: 'Request ID',
        model: 'Модель',
        requestKind: 'Тип',
        startedAt: 'Начало',
        age: 'Длительность',
        ageSeconds: '{{count}} с',
        ageMinutesSeconds: '{{minutes}} мин {{seconds}} с',
        ageHoursMinutes: '{{hours}} ч {{minutes}} мин',
        copyRequestId: 'Скопировать request ID',
        requestIdCopied: 'Request ID скопирован.',
        requestIdCopyFailed: 'Не удалось скопировать request ID.',
        requestsLoading: 'Загрузка активных запросов…',
        requestsUnavailable: 'Сведения об активных запросах недоступны.',
        noRequests: 'Сейчас нет запросов в работе.',
        loadMore: 'Загрузить ещё',
        editTitle: 'Лимиты параллельности',
        totalLimit: 'Общий лимит credential',
        modelLimits: 'Лимиты моделей',
        addModel: 'Добавить модель',
        modelPlaceholder: 'Model ID',
        modelInputLabel: 'Model ID в строке {{index}}',
        modelLimitInputLabel: 'Лимит параллельности в строке модели {{index}}',
        removeModelAtIndex: 'Удалить строку лимита модели {{index}}',
        noModelLimits: 'Лимиты моделей не настроены.',
        contractInvalid:
          'Home сообщает о поддержке политик параллельности, но текущую политику не удалось безопасно загрузить. Лимиты не будут изменены.',
        policyLoadFailed: 'Не удалось загрузить текущую политику параллельности: {{message}}',
        versionConflict:
          'Политика параллельности изменилась после загрузки. Проверьте обновлённые значения и сохраните снова.',
        lowerLimitWarning:
          'Новый лимит ниже текущего числа запросов. Активные запросы продолжатся; новые dispatch сверх лимита будут блокироваться, пока нагрузка не опустится ниже него.',
        validation: {
          totalLimit: 'Общий лимит credential должен быть неотрицательным целым числом.',
          modelRequired: 'Введите model ID или удалите строку.',
          modelInvalid: 'Введите корректный model ID длиной не более 256 байт UTF-8.',
          modelLimit: 'Лимит для {{model}} должен быть неотрицательным целым числом.',
          duplicateModel: 'Модель {{model}} настроена несколько раз.',
        },

        cellUnsupported: 'Не поддерживается',
        cellLoading: 'Загрузка данных о запросах в работе',
        cellUnknown: 'Снимок запросов в работе пока отсутствует.',
        cellUnavailable: 'Не удалось загрузить данные. Откройте подробности и повторите попытку.',
        cellStale:
          'Снимок устарел, неполон или не обновлён. Показаны последние известные значения.',
      },
      delete: {
        title: 'Удалить credential?',
        confirm: 'Удалить credential "{{name}}"?',
      },
      toast: {
        downloaded: 'Credential скачан.',
        updated: 'Метаданные учётных данных обновлены.',
        noChanges: 'Нет изменений для сохранения.',
        deleted: 'Credential удален.',
        bulkEnabled: 'Credentials включены: {{count}}.',
        bulkDisabled: 'Credentials отключены: {{count}}.',
        bulkDeleted: 'Credentials удалены: {{count}}.',
        statusUpdated: 'Credential status обновлен.',
        cooldownCleared: 'Охлаждение сброшено.',
        cooldownNotActive: 'Нет активного охлаждения для сброса.',
        cooldownResetUnavailable: 'Сброс охлаждения недоступен в этой среде выполнения.',
        cooldownCredentialMissing: 'Эти учётные данные больше не существуют.',
        oauthStarted: 'Ссылка OAuth авторизации создана.',
        oauthLinkCopied: 'Ссылка OAuth авторизации скопирована.',
        oauthUserCodeCopied: 'Код устройства скопирован.',
        oauthStatusChecked: 'OAuth status: {{status}}.',
        oauthCallbackSubmitted: 'OAuth callback отправлен.',
        oauthCompleted: 'Авторизация OAuth завершена.',
        oauthPollingStopped:
          'Авторизация OAuth ещё обрабатывается; автоматическая проверка остановлена.',
        vertexImported: 'Vertex credential импортирован.',
      },
    },
    accessKeysPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Клиентские ключи доступа загружаются из Management API. Подключите runtime перед управлением клиентскими ключами.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить access keys',
        description: 'Проверьте management endpoint, key и route /api-keys.',
        retry: 'Повторить',
      },
      loading: {
        title: 'Загрузка ключей доступа',
        description:
          'Читаем из Management API клиентские ключи доступа и связанные данные владельцев.',
      },
      header: {
        title: 'Клиентские ключи доступа',
        total: 'Настроено ключей: {{count}}',
      },
      actions: {
        refresh: 'Синхронизировать',
        syncing: 'Синхронизация',
        new: 'Новый ключ',
        create: 'Создать ключ',
        save: 'Сохранить ключ',
        view: 'Просмотр',
        edit: 'Изменить',
        delete: 'Удалить',
        copy: 'Копировать',
        copyKey: 'Копировать ключ {{key}}',
        copyIdentifier: 'Копировать идентификатор {{identifier}}',
        reveal: 'Показать',
        hide: 'Скрыть',
        generate: 'Сгенерировать ключ',
        replace: 'Заменить все',
      },
      list: {
        title: 'Access keys',
        filterPlaceholder: 'Фильтр keys',
        empty: 'Нет access keys для текущего фильтра.',
        identity: 'Имя / ключ',
        identifier: 'ID ключа',
        identifierHint:
          'Идентификатор в записях об использовании и оплате. Не меняется при переименовании или ротации ключа.',
        key: 'Ключ',
        owner: 'Владелец',
        credentialScope: 'Credential scope',
        modelScope: 'Model scope',
        unassigned: 'Не назначен',
        unrestricted: 'Без ограничений',
        length: 'Длина',
        status: 'Статус',
        actions: 'Действия',
      },
      status: {
        accepted: 'Accepted',
      },
      bulk: {
        selectAll: 'Выбрать все ключи в текущем списке',
        selectOne: 'Выбрать access key {{key}}',
        selected: 'Выбрано ключей: {{count}}',
        clearSelection: 'Снять выбор',
        deleteSelected: 'Удалить выбранные',
        deleteTitle: 'Удалить выбранные access keys?',
        deleteConfirm: 'Удалить выбранные access keys: {{count}}?',
      },
      detail: {
        title: 'Детали key',
        empty: 'Выберите key или создайте новый.',
        secret: 'Secret value',
        noName: 'Без отображаемого имени',
        fields: {
          name: 'Отображаемое имя',
          identifier: 'Идентификатор ключа',
          status: 'Статус',
          prefix: 'Prefix',
          suffix: 'Suffix',
          length: 'Длина',
          owner: 'Владелец',
          credentialScope: 'Credential scope',
          modelScope: 'Model scope',
        },
      },
      form: {
        createEyebrow: 'Создать access key',
        createTitle: 'Новый downstream key',
        editTitle: 'Обновить downstream key',
        keyValue: 'Key value',
        displayName: 'Отображаемое имя',
        displayNamePlaceholder: 'например, Production key',
        displayNameHint:
          'Необязательно, до {{max}} символов. Переименование не меняет значение ключа, владельца или области доступа.',
        validation: {
          required: 'Key value обязателен.',
          displayNameTooLong: 'Отображаемое имя не должно превышать {{max}} символов.',
        },
      },
      replace: {
        title: 'Заменить все access keys',
        description:
          'Использует PUT /api-keys и заменяет весь список downstream keys. Один key на строку.',
        warning:
          'После отправки список ключей будет перезаписан. Для неизмененных ключей сохраняются владелец и области доступа; новые ключи начинают без ограничений.',
        textarea: 'Keys',
        confirm:
          'Заменить все access keys введенным списком? Привязки областей сохраняются только для неизмененных ключей.',
      },
      delete: {
        title: 'Удалить access key?',
        confirm: 'Удалить access key {{key}}?',
      },
      toast: {
        copied: 'Access key скопирован.',
        identifierCopied: 'Идентификатор скопирован.',
        created: 'Access key создан.',
        updated: 'Access key обновлен.',
        replaced: 'Список access keys заменен.',
        deleted: 'Access key удален.',
        bulkDeleted: 'Удалено access keys: {{count}}.',
      },
    },
    usersPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Пользователи, клиентские ключи и области доступа загружаются из Management API. Подключите runtime перед управлением базовым многопользовательским доступом.',
        action: 'Подключить runtime',
      },
      unsupported: {
        title: 'Этот runtime не предоставляет управление пользователями',
        description:
          '{{mode}} не объявил поддержку управления пользователями. Страница не будет загружать таблицы управления пользователями и не будет подставлять пользователей, владельцев ключей или области доступа.',
      },
      error: {
        title: 'Не удалось загрузить пользователей',
        description: 'Проверьте management endpoint, management key и маршрут /users.',
        retry: 'Повторить',
      },
      loading: {
        title: 'Загрузка пользователей и доступа',
        description:
          'Читаем из Management API пользователей, владельцев клиентских ключей, credential scopes и model scopes.',
      },
      header: {
        title: 'Пользователи и доступ',
        users: 'Пользователей: {{count}}',
        unassignedKeys: 'Неназначенных ключей: {{count}}',
      },
      actions: {
        refresh: 'Синхронизировать',
        syncing: 'Синхронизация',
        newUser: 'Новый пользователь',
        newKey: 'Новый ключ',
        newCredentialScope: 'Новая область учетных данных',
        newModelScope: 'Новая область моделей',
        create: 'Создать пользователя',
        createKey: 'Создать ключ',
        createCredentialScope: 'Создать область учетных данных',
        createModelScope: 'Создать область моделей',
        save: 'Сохранить изменения',
        addBinding: 'Добавить связь',
        retry: 'Повторить',
        view: 'Открыть',
        edit: 'Изменить',
        delete: 'Удалить',
      },
      status: {
        active: 'Активен',
        deleted: 'Удален',
        notReturned: 'Не возвращено',
        notDeleted: 'Не удален',
      },
      list: {
        empty: 'Нет пользователей для текущего фильтра.',
        user: 'Пользователь',
        status: 'Статус',
        credits: 'Кредиты',
        periodLimits: 'Лимиты',
        keys: 'Client keys',
        updatedAt: 'Обновлено',
        actions: 'Действия',
      },
      form: {
        createTitle: 'Новый пользователь',
        editTitle: 'Изменить пользователя',
        username: 'Username',
        usernamePlaceholder: 'user@example.com',
        usernameLockedHint:
          'Username идентифицирует субъект доступа и блокируется после создания. Чтобы изменить его, удалите пользователя и создайте заново.',
        password: 'Начальный пароль',
        passwordOptional: 'Новый пароль (необязательно)',
        passwordPlaceholder:
          'Необязательно. Оставьте пустым, чтобы создать пользователя без пароля.',
        credits: 'Кредиты',
        creditsPlaceholder: '0',
        creditsHint: 'Клиентские ключи этого пользователя блокируются, если кредитов 0 или меньше.',
        creditsUnlimited: 'Безлимитный общий баланс',
        creditsUnlimitedHint:
          'Общий баланс не проверяется и не списывается; включённые периодические лимиты продолжают действовать.',
        creditsUnlimitedCreditsHint:
          'Безлимитный режим включён: баланс сохраняется, но не проверяется.',
        timezone: 'Часовой пояс',
        timezoneHint: 'Часовой пояс IANA для календарных окон.',
        noCredentialGroups: 'Области учетных данных еще не созданы.',
        noModelGroups: 'Области моделей еще не созданы.',
        validation: {
          usernameRequired: 'Username обязателен.',
          keyRequired: 'Значение ключа обязательно.',
          groupNameRequired: 'Название области обязательно.',
          groupRequired: 'Выберите область.',
          authRequired: 'Выберите хотя бы одни учетные данные.',
          authAlreadyBound: 'Эти учетные данные уже связаны с текущей областью.',
          modelRequired: 'Выберите хотя бы одну модель.',
          modelAlreadyBound: 'Эта модель уже связана с текущей областью.',
          creditsInvalid: 'Кредиты должны быть числом больше или равным 0.',
          timezoneRequired: 'Часовой пояс обязателен.',
          timezoneInvalid: 'Часовой пояс не является допустимым поясом IANA.',
          limitInvalid: 'Лимит для окна «{{window}}» должен быть числом больше или равным 0.',
          windowModeInvalid: 'Этот режим окна не поддерживается для «{{window}}».',
          weekResetDayInvalid: 'День начала недели должен быть целым числом от 1 до 7.',
          weekResetHourInvalid: 'Час начала недели должен быть целым числом от 0 до 23.',
          bindingBatchFailed: 'Не удалось создать связей: {{failed}}. {{message}}',
        },
      },
      periodLimits: {
        sectionTitle: 'Периодические лимиты',
        sectionHint:
          'Включённые окна применяются одновременно ко всем клиентским ключам этого пользователя.',
        unsupportedForm:
          'Эта среда не поддерживает управление периодическими лимитами. Их поля не будут отправлены.',
        unsupportedDetail: 'Эта среда не поддерживает статус периодических лимитов.',
        windows: {
          '5h': '5 часов',
          '1d': '1 день',
          '7d': '7 дней',
          '30d': '30 дней',
        },
        limitLabel: 'Лимит кредитов',
        modeLabel: 'Режим окна',
        modes: {
          first_use: 'С первого использования',
          sliding: 'Скользящее',
          calendar: 'Календарное',
        },
        zeroLimitWarning: 'Лимит 0 немедленно блокирует новые запросы.',
        weekResetDay: 'Неделя начинается с',
        weekResetHour: 'Час начала недели (0–23)',
        weekDays: {
          '1': 'Понедельник',
          '2': 'Вторник',
          '3': 'Среда',
          '4': 'Четверг',
          '5': 'Пятница',
          '6': 'Суббота',
          '7': 'Воскресенье',
        },
        enableWindow: 'Переключить лимит окна «{{window}}»',
        noLimit: 'Лимит для этого окна не задан.',
        status: {
          disabled: 'Отключено',
          notStarted: 'Не начато',
          active: 'Активно',
          exhausted: 'Исчерпано',
          enabledShort: 'включено',
        },
        progressLabel: 'Использование окна «{{window}}»',
        usageSummary: 'Использовано {{used}} / {{limit}} · осталось {{remaining}}',
        windowActive: '{{start}} – {{end}}',
        windowResetsAt: 'сброс {{time}}',
        windowNotStarted: 'окно откроется при первом платном запросе',
        summaryTimezone: 'Часовой пояс: {{timezone}}',
        summaryUnlimited: 'Безлимитный общий баланс',
        loadError: 'Не удалось загрузить статус периодических лимитов.',
        tableBlocked: 'Блок: {{windows}}',
        tableEnabled: 'Окон: {{count}}',
        actions: {
          reset: 'Сбросить…',
        },
        reset: {
          title: 'Сброс счётчиков периодов',
          description:
            'Мягкий сброс счётчиков периодов для {{name}}. История списаний сохраняется, а включённые лимиты продолжают ограничивать новые запросы.',
          windowsLabel: 'Окна для сброса',
          modeLabel: 'Режим сброса',
          modes: {
            counter: 'Сброс счётчиков',
            counterHint:
              'Использование считается заново с текущего момента; окна первого использования откроются при следующем списании.',
            windowOnly: 'Только начало окна',
            windowOnlyHint:
              'Очищает время начала активных окон; для скользящих и календарных окон использование также обнуляется.',
          },
          validation: {
            windowsRequired: 'Выберите хотя бы одно окно.',
            modeInvalid: 'Этот режим сброса не поддерживается.',
            windowsInvalid: 'Выбранные окна не поддерживаются.',
          },
          confirm: 'Сбросить счётчики',
        },
      },
      keys: {
        keyValue: 'Значение ключа',
        owner: 'Владелец',
        unassigned: 'Не назначен',
        ownerUnavailableHint:
          'Пользователь удалён или отсутствует в списке доступных. Можно сохранить другие настройки, оставив прежнего владельца, или выбрать другого пользователя.',
        emptyScopeHint:
          'Если область не выбрана, ключ не добавляет ограничений по учетным данным или моделям.',
        empty: 'Клиентских ключей пока нет.',
        key: 'Клиентский ключ',
        length: 'Длина',
        sequence: 'Номер {{index}}',
        createTitle: 'Новый клиентский ключ',
        editTitle: 'Изменить доступ ключа',
      },
      scopes: {
        credential: 'Область учетных данных',
        model: 'Область моделей',
        unrestricted: 'Без ограничений',
      },
      groups: {
        channelName: 'Название области учетных данных',
        modelName: 'Название области моделей',
        disabled: 'Отключено',
        disabledHint: 'Отключенные области не используются backend для проверки доступа.',
        group: 'Область',
        groupPlaceholder: 'Выберите область',
        credential: 'Учетные данные аккаунта',
        copyCredentialId: 'Копировать ID учётных данных {{id}}',
        credentialIdCopied: 'ID учётных данных скопирован',
        credentialState: {
          disabled: 'Отключены',
          unavailable: 'Временно недоступны',
          deleted: 'Учётные данные удалены',
          unresolved: 'Учётные данные не подтверждены',
        },
        channelSearchPlaceholder: 'Поиск по области, учётным данным, провайдеру или ID',
        channelSearchEmpty: 'Подходящих областей учётных данных нет.',
        modelGroupSearchEmpty: 'Подходящих областей моделей нет.',
        credentialCandidatesDenied:
          'У этого подключения нет прав на просмотр учётных данных для привязки.',
        credentialCandidatesFailed: 'Не удалось загрузить учётные данные для привязки.',
        loadingCredentialMetadata: 'Загрузка названий и состояний учётных данных…',
        credentialMetadataUnavailable:
          'Названия и состояния учётных данных недоступны. Связями по-прежнему можно управлять по ID.',
        credentialSearchPlaceholder: 'Поиск по названию, провайдеру или ID',
        credentialEmpty: 'Нет учетных данных аккаунта, доступных для выбора.',
        credentialSearchEmpty: 'Нет учетных данных аккаунта по условиям поиска.',
        credentialAlreadyBound: 'Связано',
        credentialUnavailable: 'Недоступно',
        credentialSelectedCount: 'Выбрано учетных данных: {{count}}',
        credentialFilteredCount: 'Текущих результатов: {{count}}',
        credentialSelectHint:
          'Можно выбрать несколько записей. Уже привязанные, отключённые и временно недоступные учётные данные выбрать нельзя.',
        authId: 'Credential ID',
        model: 'Модель',
        modelId: 'Model ID',
        modelSearchPlaceholder: 'Поиск по названию модели, provider, каналу или ID',
        modelCandidateEmpty: 'Нет моделей, доступных для выбора.',
        modelSearchEmpty: 'Нет моделей по условиям поиска.',
        modelAlreadyBound: 'Связано',
        modelScopeAvailable: 'Доступна runtime',
        modelScopeStatic: 'Статический каталог',
        modelSourceFilterLabel: 'Источник',
        modelSourceFilters: {
          all: 'Все',
          available: 'Runtime',
          static: 'Static',
        },
        modelSelectedCount: 'Выбрано моделей: {{count}}',
        modelFilteredCount: 'Текущих результатов: {{count}}',
        selectFilteredItems: 'Выбрать результаты',
        invertFilteredItems: 'Инвертировать',
        clearSelectedItems: 'Очистить выбор',
        modelSelectHint:
          'Можно выбрать одну или несколько моделей. Сначала показаны модели текущего runtime, затем статический каталог. Уже связанные модели нельзя выбрать повторно.',
        channelEmpty: 'Областей учетных данных пока нет.',
        modelEmpty: 'Областей моделей пока нет.',
        detailCount: 'Связей: {{count}}',
        noDetails: 'Связей пока нет.',
        detailChannels: 'Область учетных данных',
        detailChannelsHint:
          'Если ничего не выбрано, связь модели наследует область учетных данных клиентского ключа; выбор областей ограничивает отправку только ими.',
        detailChannelsInherit: 'Наследует область ключа',
        unsupportedTitle: 'Области доступа недоступны',
        unsupportedDescription:
          'Этот runtime не предоставляет маршруты областей учетных данных или моделей. Пользователи и клиентские ключи остаются видимыми без подстановки данных областей.',
        channelCreateTitle: 'Новая область учетных данных',
        modelCreateTitle: 'Новая область моделей',
        channelEditTitle: 'Изменить область учетных данных',
        modelEditTitle: 'Изменить область моделей',
        channelBindingTitle: 'Добавить связь учетных данных',
        modelBindingTitle: 'Добавить связь модели',
      },
      balance: {
        common: {
          na: '—',
        },
        actions: {
          balance: 'Баланс',
          recharge: 'Пополнить',
          deduct: 'Списать',
        },
        bulk: {
          selectAll: 'Выбрать доступных пользователей в текущем списке',
          selectOne: 'Выбрать пользователя {{user}}',
          selected: 'Выбрано пользователей: {{count}}',
          selectedSummary:
            'Массовая операция создаст отдельную запись баланса для каждого пользователя.',
          clearSelection: 'Снять выбор',
          balanceSelected: 'Операция баланса',
        },
        sheet: {
          title: 'Операция баланса',
          batchTitle: 'Массовая операция баланса',
          description:
            'Целевой пользователь задан действием в таблице. Введите сумму, чтобы создать запись баланса.',
          batchDescription:
            'Операции отправляются по одному пользователю, и для каждого создается отдельная запись баланса.',
        },
        form: {
          target: 'Объект операции',
          targetCount: 'Пользователей: {{count}}',
          operation: 'Тип операции',
          currentTotal: 'Текущий баланс всего',
          afterTotal: 'Баланс после всего',
          batchHint:
            'Одна сумма и одно примечание будут применены к каждому пользователю; backend запишет их отдельно.',
          negativeTargetHint:
            'После списания отрицательный баланс будет у {{count}} пользователей. Home допускает отрицательный баланс, но подтвердите, что это ожидаемо.',
          amount: 'Сумма',
          amountSingleHint: 'Сумма применяется к текущему пользователю.',
          amountBatchHint: 'Сумма применяется к каждому выбранному пользователю.',
          note: 'Примечание',
          noteRequired: 'Примечание, обязательно',
        },
        validation: {
          targetRequired: 'Выберите хотя бы одного доступного пользователя.',
          amountRequired: 'Сумма должна быть больше 0.',
          noteRequired: 'Для списания нужно примечание.',
        },
        confirm: {
          rechargeTitle: 'Подтвердить пополнение?',
          deductTitle: 'Подтвердить списание?',
          batchRechargeTitle: 'Подтвердить массовое пополнение?',
          batchDeductTitle: 'Подтвердить массовое списание?',
          rechargeDescription:
            'После отправки будет создана запись баланса. Проверьте пользователя и итоговый баланс.',
          deductDescription:
            'Списание создаст запись баланса. Проверьте пользователя, сумму и итоговый баланс.',
          batchDescription:
            'Запросы будут отправлены для каждого выбранного пользователя. Проверьте количество пользователей, сумму на пользователя и итоговые балансы.',
          user: 'Пользователь',
          users: 'Пользователи',
          amountPerUser: 'Сумма на пользователя',
          totalAmount: 'Общее изменение',
          currentTotal: 'Текущий баланс всего',
          afterTotal: 'Баланс после всего',
          note: 'Примечание',
          negativeResult:
            'После операции отрицательный баланс будет у {{count}} пользователей. Home допускает отрицательный баланс, но подтвердите, что это ожидаемо.',
          action: 'Подтвердить',
        },
        toast: {
          noEligibleUsers: 'Нет доступных пользователей.',
          batchCompleted: 'Операция баланса выполнена для {{count}} пользователей.',
          partialFailed: 'Выполнено: {{succeeded}}, ошибок: {{failed}}: {{message}}',
          failed: 'Операции не выполнены для {{count}} пользователей: {{message}}',
        },
      },
      detail: {
        title: 'Детали пользователя',
        passwordStored: 'Пароль сохранен',
        userId: 'ID пользователя: {{id}}',
        sections: {
          profile: 'Профиль',
          periodLimits: 'Периодические лимиты',
          access: 'Область доступа',
        },
        fields: {
          id: 'ID',
          username: 'Username',
          createdAt: 'Создан',
          updatedAt: 'Обновлен',
          deletedAt: 'Удален',
          credits: 'Кредиты',
          mfa: 'MFA',
          passkeyCount: 'Passkeys',
        },
      },
      toast: {
        userCreated: 'Пользователь создан.',
        userUpdated: 'Пользователь обновлен.',
        userDeleted: 'Пользователь удален.',
        keyCreated: 'Клиентский ключ создан.',
        keyUpdated: 'Доступ ключа обновлен.',
        keyDeleted: 'Клиентский ключ удален.',
        groupCreated: 'Область создана.',
        groupUpdated: 'Область обновлена.',
        groupDeleted: 'Область удалена.',
        bindingCreated: 'Связь добавлена.',
        bindingsCreated: 'Связей добавлено: {{count}}.',
        bindingsPartiallyCreated: 'Связей добавлено: {{created}}, ошибок: {{failed}}.',
        bindingDeleted: 'Связь удалена.',
        recharged: 'Пополнение отправлено.',
        deducted: 'Списание отправлено.',
        periodLimitsReset: 'Счётчики периодов сброшены.',
      },
      workspace: {
        title: 'Рабочая область доступа',
        filterPlaceholder: 'Фильтр по пользователям, ключам или областям',
      },
      tabs: {
        users: 'Пользователи',
        keys: 'Клиентские ключи',
        channelGroups: 'Области учетных данных',
        modelGroups: 'Области моделей',
      },
      sheet: {
        userCreateDescription:
          'Создайте субъект доступа, которому можно назначать клиентские ключи. Пароль можно оставить пустым.',
        userEditDescription:
          'Username остается фиксированным после создания. Здесь обновляются только пароль и другие обслуживаемые поля.',
        userDetailDescription:
          'Просмотрите профиль пользователя, количество клиентских ключей и назначенные области доступа.',
        keyCreateDescription:
          'Создайте клиентский ключ доступа и при необходимости назначьте пользователя, области учетных данных и области моделей.',
        keyEditDescription:
          'Настройте владельца ключа и области доступа. Само значение ключа не меняется.',
        channelGroupCreateDescription:
          'Создайте область учетных данных, на которую могут ссылаться клиентские ключи.',
        modelGroupCreateDescription:
          'Создайте область моделей, на которую могут ссылаться клиентские ключи.',
        channelGroupEditDescription:
          'Измените название области учетных данных и состояние включения.',
        modelGroupEditDescription: 'Измените название области моделей и состояние включения.',
        channelBindingDescription:
          'Найдите и выберите одни или несколько учетных данных аккаунта для добавления в область. Связанные с областью клиентские ключи смогут использовать эти учетные данные.',
        modelBindingDescription:
          'Найдите и выберите одну или несколько моделей для добавления в область. Связанные с областью клиентские ключи смогут использовать эти модели.',
      },
      delete: {
        title: 'Подтвердите удаление',
        user: 'Удалить пользователя "{{name}}"? Это не удалит глобальные учетные данные автоматически.',
        key: 'Удалить клиентский ключ {{name}}? Связанные клиенты сразу перестанут работать.',
        group: 'Удалить область "{{name}}"? Назначенные ключи потеряют ссылку на эту область.',
        credentialBinding: 'Удалить привязку «{{name}}» из области «{{group}}»?',
        detail: 'Удалить связь "{{name}}"?',
      },
    },
    sensitiveReplacements: {
      blankPattern: 'CPA пропускает правила с пустым выражением.',
      literalReplacements: 'Замена фраз',
      patternReplacements: 'Замена по выражению',
      literalHint: 'Укажите исходную фразу и текст замены. Пустая замена удаляет совпадение.',
      patternHint:
        'Используется синтаксис Go RE2. Порядок правил влияет на пересекающиеся совпадения. Для ссылки на группу используйте $1 или ${1}. Пустая замена удаляет совпадение.',
      addLiteral: 'Добавить фразу',
      addPattern: 'Добавить выражение',
      literalRow: 'Исходная фраза {{index}}',
      patternRow: 'Выражение {{index}}',
      replacement: 'Заменить на',
      replacementRow: 'Замена для правила {{index}}',
      emptyDeletes: 'Оставьте пустым для удаления',
      missing: 'Введите исходную фразу или выражение.',
      duplicate: 'Такая фраза уже есть в другой строке. Каждая фраза должна быть уникальной.',
      incomplete: 'Заполните правила замены и устраните дубликаты перед сохранением.',
      unsupported:
        'Редактор не поддерживает формат правил в этом поле. Остальные настройки можно сохранить.',
      up: 'Выше',
      down: 'Ниже',
      remove: 'Удалить',
      removeRow: 'Удалить правило {{index}}',
      removeHint: 'Удаление вступит в силу после сохранения.',
    },
    configPage: {
      compatibility: {
        unavailable:
          'Маршрут API для этого параметра недоступен. Проверьте версию сервера и путь прокси. Черновик остался в форме.',
        unsupported: 'Сервер не поддерживает это изменение. Черновик сохранён в форме.',
        rejected:
          'Сервер отклонил значение. Черновик сохранён в форме. Проверьте параметр и повторите попытку.',
        failed:
          'Не удалось подтвердить сохранение. Черновик остался в форме для повторной попытки.',
        discardField: 'Отменить это изменение',
        saveFailed: 'Не удалось сохранить «{{field}}». Черновик остался в форме.',
      },
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Системная конфигурация загружается из Management API. Подключите runtime перед чтением, изменением и сохранением.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить системную конфигурацию',
        description: 'Проверьте management endpoint, management key и маршруты конфигурации.',
        retry: 'Повторить',
      },
      loading: {
        title: 'Загрузка конфигурации',
        description:
          'Читаем текущую runtime-конфигурацию перед открытием визуальной рабочей области.',
      },
      header: {
        title: 'Рабочая область конфигурации',
        description:
          'Редактируйте поддерживаемые runtime-настройки через одну визуальную рабочую область.',
        runtime: 'Runtime: {{mode}}',
        updatedAt: 'Обновлено {{time}}',
      },
      actions: {
        reload: 'Перезагрузить',
        save: 'Сохранить',
        viewChanges: 'Показать изменения',
        restoreDefault: 'Вернуть по умолчанию',
        showSensitive: 'Показать чувствительное поле',
        hideSensitive: 'Скрыть чувствительное поле',
      },
      status: {
        unknown: 'Неизвестно',
        clean: 'Нет несохраненных изменений',
        visualChangeCount: 'Визуальных изменений: {{count}}',
        enabled: 'Включено',
        disabled: 'Выключено',
        emptyValue: 'пусто',
      },
      outline: {
        title: 'Разделы конфигурации',
      },
      networkPanels: {
        current: 'Текущий outbound proxy',
        pool: 'Proxy pool',
      },
      sections: {
        server: {
          title: 'Runtime сервера',
          shortTitle: 'Сервер',
          description:
            'Настройте порт, адрес привязки, список разрешённых IP-адресов клиентов RESP, доверенные прокси и коммерческий режим.',
        },
        cpaServer: {
          title: 'Настройки сервера на узлах CPA',
          shortTitle: 'Узлы CPA',
          description: 'Home передаёт эти настройки подключённым узлам CPA.',
        },
        discovery: {
          title: 'Обнаружение сервиса',
          shortTitle: 'Discovery',
          description:
            'Home передаёт эти настройки узлам CPA. Узлы публикуют только API моделей. Адреса интерфейса управления в объявления не включаются.',
        },
        tls: {
          title: 'TLS',
          shortTitle: 'TLS',
          description: 'Настройка HTTPS, пути сертификата и пути приватного ключа.',
        },
        remoteManagement: {
          title: 'Удаленное управление',
          shortTitle: 'Управление',
          description:
            'Управление удаленным доступом к Management API, management key и обновлением панели.',
        },
        userEmail: {
          title: 'Почта пользователей',
          shortTitle: 'Почта',
          description:
            'Настройка отправки писем подтверждения и восстановления: отправитель, SMTP-подключение и срок действия токенов.',
        },
        plugins: {
          title: 'Настройки плагинов',
          shortTitle: 'Плагины',
          description:
            'Настройка включения плагинов, каталога артефактов, сторонних источников магазина и правил store auth.',
        },
        oauthRules: {
          title: 'Правила моделей OAuth',
          shortTitle: 'OAuth rules',
          description:
            'Настройте исключения, псевдонимы, контекстные окна моделей и правила обработки ошибок для OAuth и файловых учётных данных.',
        },
        oauthProviders: {
          title: 'Провайдеры OAuth',
          shortTitle: 'Провайдеры',
          description:
            'Настройка каталога учётных данных OAuth, числа одновременных обновлений и параметров провайдеров Codex, Antigravity и Devin.',
        },
        devin: {
          title: 'Devin',
          shortTitle: 'Devin',
          description: 'Фильтрация строк и замена текста в системных инструкциях Devin.',
        },
        liveMediaRelay: {
          title: 'Codex · Ретрансляция живого медиа',
          shortTitle: 'Медиарелей',
          description:
            'Настройка ретрансляции живого медиа (аудио/видео) Codex: лимит сессий, публичный IP, диапазон UDP-портов и ICE-серверы.',
        },
        system: {
          title: 'Журналы и usage',
          shortTitle: 'Журналы',
          description:
            'Настройка отладки, журналов запросов, записи журналов в файлы, сроков хранения, pprof и очереди Redis. Здесь также показано состояние сбора статистики.',
        },
        network: {
          title: 'Сетевой proxy',
          shortTitle: 'Сеть',
          description:
            'Настройка outbound proxy для запросов сервера и passthrough заголовков запросов.',
        },
        streaming: {
          title: 'Повторы и маршрутизация',
          shortTitle: 'Роутинг',
          description:
            'Управление повторами запросов, совпадением prefix модели, стратегией маршрутизации, session affinity и транспортным keepalive.',
        },
        credentialConcurrency: {
          title: 'Параллелизм учетных данных',
          shortTitle: 'Параллелизм',
          description:
            'Настройка heartbeat, reclaim и release для CPA. Первые четыре пункта отклоняются backend, пока любой CPA online (active/canceling).',
        },
        credentialInFlight: {
          title: 'Снапшоты in-flight',
          shortTitle: 'In-flight',
          description:
            'Частота наблюдения in-flight запросов и лимиты памяти. stale-after должен быть не меньше 3× snapshot-interval.',
        },
        client: {
          title: 'Совместимость с клиентами',
          shortTitle: 'Клиенты',
          description:
            'Настройте инструменты моделей и воспроизведение истории диалога на узлах CPA.',
        },
        codexSearchCache: {
          title: 'Кеш веб-поиска Codex',
          shortTitle: 'Кеш поиска',
          description:
            'Когда сеанс Codex Responses использует Claude, CPA может восстанавливать отсутствующие результаты поиска при повторной передаче истории.',
        },
        claudeExecution: {
          title: 'Выполнение запросов Claude',
          shortTitle: 'Выполнение Claude',
          description:
            'Настройте обработку отказов модели и фиксацию даты в сеансах Claude на узлах CPA.',
        },
        claudeRequestHeaders: {
          title: 'Заголовки запросов Claude',
          shortTitle: 'Заголовки Claude',
          description:
            'Настройте распознавание штатных клиентов Claude Code и подготовку запросов к Claude.',
        },
        codexTransport: {
          title: 'Сжатие при передаче Codex',
          shortTitle: 'Сжатие Codex',
          description:
            'Настройте сжатие исходящих HTTP-запросов и согласование сжатия WebSocket на узлах CPA.',
        },
        upstream: {
          title: 'Поведение upstream',
          shortTitle: 'Upstream',
          description:
            'Управление маскировкой запросов, сжатием, охлаждением и поведением стриминга для upstream Codex, Claude и xAI.',
        },
        headers: {
          title: 'Подмена заголовков',
          shortTitle: 'Заголовки',
          description:
            'Настройка заголовков по умолчанию для запросов к upstream Claude и Codex: подмена идентификаторов клиента и стабилизация профиля устройства.',
        },
        payload: {
          title: 'Преобразование запросов',
          shortTitle: 'Преобразование',
          description: 'Правила учитывают модель и протокол и выполняются в порядке категорий.',
        },
        antigravity: {
          title: 'Antigravity',
          shortTitle: 'Antigravity',
          description:
            'Длительность паузы при нарушении условий, обработка системных инструкций, кредиты и пул соединений.',
        },
        multimedia: {
          title: 'Мультимедиа',
          shortTitle: 'Медиа',
          description:
            'Управление обработкой генерации изображений и кэшем авторизации результатов видео.',
        },
      },
      fields: {
        debug: {
          label: 'Debug режим',
          description: 'Выводит больше runtime diagnostics. Используйте осторожно в production.',
        },
        port: {
          label: 'Порт прослушивания CPA',
          description:
            'Порт прослушивания, распространяемый на узлы CPA (1–65535). Изменения сохраняются и передаются сразу, но запущенные процессы CPA необходимо перезапустить для применения.',
          placeholder: '8317',
        },
        usageStatisticsEnabled: {
          label: 'Статистика использования',
          description:
            'Home всегда включает сбор статистики. Здесь показано состояние, полученное от сервера.',
        },
        loggingToFile: {
          label: 'Файловые журналы',
          description: 'Записывать журналы в файлы для долгосрочной диагностики.',
        },
        logsMaxTotalSizeMb: {
          label: 'Максимум журналов MB',
          description: 'Ограничение общего размера файлов журналов. 0 означает политику сервера.',
        },
        errorLogsMaxFiles: {
          label: 'Файлы error logs',
          description: 'Ограничение числа сохраняемых файлов error logs.',
        },
        tlsEnable: {
          label: 'Включить HTTPS',
          description: 'Обслуживать внешний трафик по HTTPS с настроенным TLS сертификатом.',
        },
        tlsCert: {
          label: 'Путь сертификата',
          description: 'Путь к TLS certificate, который использует runtime.',
          placeholder: '/path/to/cert.pem',
        },
        tlsKey: {
          label: 'Путь приватного ключа',
          description: 'Путь к TLS private key, который использует runtime.',
          placeholder: '/path/to/key.pem',
        },
        remoteManagementAllowRemote: {
          label: 'Разрешить remote management',
          description: 'Разрешить доступ к Management API не только с localhost.',
        },
        remoteManagementSecretKey: {
          label: 'Management key',
          description: 'Ключ, который management panel использует для защищенного API доступа.',
          placeholder: 'Введите management key',
        },
        remoteManagementDisableControlPanel: {
          label: 'Отключить control panel',
          description: 'Отключить /management.html и синхронизацию panel.',
        },
        proxyUrl: {
          label: 'Outbound proxy URL',
          description:
            'Proxy URL для исходящих запросов сервера. Пустое значение удаляет настройку.',
          placeholder: 'http://127.0.0.1:7890',
        },
        requestLog: {
          label: 'Request log',
          description: 'Записывать request-level logs для диагностики.',
        },
        pluginsEnabled: {
          label: 'Включить систему плагинов',
          description:
            'Разрешить Home и downstream nodes загружать настроенные плагины. Каждый плагин все равно нужно установить и включить отдельно.',
        },
        pluginsDir: {
          label: 'Каталог артефактов плагинов',
          description: 'Локальный каталог, который каждый узел использует для артефактов плагинов.',
          placeholder: 'plugins',
        },
        pluginStoreSourcesJson: {
          label: 'Сторонние источники плагинов',
          description:
            'Дополнительные URL plugin store registry. Встроенный официальный источник всегда сохраняется.',
          placeholder: 'https://example.com/cliproxy-plugins/registry.json',
        },
        requestRetry: {
          label: 'Раунды повторов запроса',
          description:
            'Количество дополнительных раундов повторных попыток после сбоя всех учетных данных в начальном раунде. 0 отключает дополнительные раунды после первого раунда.',
        },
        maxRetryCredentials: {
          label: 'Макс. учетных данных на раунд повтора',
          description:
            'Максимальное количество учетных данных, опрашиваемых в каждом раунде повтора. 0 или отрицательное число означает проверку всех доступных учетных данных без лимита на раунд.',
        },
        maxRetryInterval: {
          label: 'Макс. интервал ожидания повтора (сек)',
          description:
            'Максимальное время ожидания (в секундах) для восстановления охлаждающихся учетных данных. Когда все учетные данные находятся на охлаждении, сервер ожидает до этого времени восстановления ближайших данных перед переходом к следующему раунду.',
        },
        disableCooling: {
          label: 'Отключить обычные паузы',
          description:
            'При включении Home пропускает обычные паузы при ошибках запросов и исчерпании квоты. Настройки провайдера или учётных данных могут переопределить этот выбор. Ошибка с признаком force_cooldown всё равно вызывает паузу.',
        },
        forceModelPrefix: {
          label: 'Требовать совпадение prefix модели',
          description:
            'Если включено, запросы без prefix модели используют только учетные данные без Prefix.',
        },
        routingStrategy: {
          label: 'Стратегия маршрутизации',
          description: 'Стратегия выбора при нескольких ключах или учетных данных.',
        },
        oauthExcludedModelsJson: {
          label: 'Disabled models',
          description:
            'Выберите модели, которые нужно исключить для OAuth или файловых учётных данных каждого канала.',
          placeholder: '{"claude":["claude-opus-4.5"]}',
        },
        oauthModelSettingsJson: {
          label: 'Настройки моделей OAuth',
          description:
            'Задайте размер контекстного окна для моделей OAuth. Совпадение по существующему псевдониму имеет приоритет перед совпадением по исходному имени. У моделей с API-ключами свои настройки.',
        },
        oauthModelAliasJson: {
          label: 'Model aliases',
          description:
            'Настройте client-visible model aliases по channel и сопоставьте их с upstream model names.',
          placeholder:
            '{"claude":[{"name":"claude-sonnet-4","alias":"sonnet","fork":true,"force-mapping":true}]}',
        },
        payloadRulesJson: {
          label: 'Правила преобразования запросов',
          description: 'Изменение параметров и текста сообщений по модели и протоколу.',
          placeholder: '{"override":[]}',
        },
        antigravityLiteralReplacements: { label: 'Замена фраз (Antigravity)' },
        antigravityPatternReplacements: { label: 'Замена по выражению (Antigravity)' },
        antigravitySensitiveWordsJson: {
          label: 'Вставка невидимых символов',
          description:
            'Antigravity вставляет символы нулевой ширины внутрь найденных слов в системных инструкциях.',
          placeholder: 'proxy\nAPI',
        },
        serverHost: {
          label: 'Адрес прослушивания',
          description:
            'Адрес, к которому привязывается сервер. Пустое значение слушает все интерфейсы.',
          placeholder: '0.0.0.0',
        },
        serverAllowHostJson: {
          label: 'Разрешённые IP-адреса клиентов RESP',
          description:
            'Ограничивает IP-адреса клиентов, которые могут подключаться к Home по RESP. Пустой список разрешает любой IP-адрес. Для каждого подключения требуется взаимная аутентификация TLS (mTLS).',
        },
        serverTrustedProxiesJson: {
          label: 'Доверенные proxy',
          description:
            'По одному IP или CIDR доверенного proxy на строку. X-Forwarded-For учитывается только от этих proxy.',
        },
        serverCommercialMode: {
          label: 'Коммерческий режим',
          description: 'Включает ограничения поведения сервера для коммерческих развертываний.',
        },
        serverMaxRequestBodyBytes: {
          label: 'Лимит тела запроса (байты)',
          description:
            'Если тело запроса превышает лимит, CPA возвращает HTTP 413. Пустое поле, ноль или отрицательное число снимают ограничение.',
          placeholder: 'По умолчанию (без лимита)',
        },
        serverResponseCompressionEnabled: {
          label: 'Сжатие ответов',
          description:
            'По умолчанию включено. Если клиент поддерживает zstd или gzip, CPA сжимает HTTP-ответы, включая потоки SSE. При переходе на WebSocket это HTTP-сжатие пропускается.',
        },
        serverResponseCompressionMinBytes: {
          label: 'Порог сжатия (байты)',
          description:
            'Порог применяется только к непотоковым ответам. CPA передаёт ответы меньшего размера без сжатия. При пустом поле, нуле или отрицательном числе используется 1024 байта.',
          placeholder: 'По умолчанию (1024 байта)',
        },
        serverShutdownTimeout: {
          label: 'Ожидание при остановке (секунды)',
          description:
            'Сколько времени CPA ждёт завершения текущих HTTP-запросов после сигнала остановки. При пустом поле, нуле или отрицательном числе соединения закрываются сразу.',
          placeholder: 'По умолчанию (сразу)',
        },
        serverGithubToken: {
          label: 'Токен GitHub',
          description:
            'Доверенные узлы CPA используют этот токен для доступа к GitHub. После его удаления узел может использовать переменную среды GITHUB_TOKEN.',
        },
        discoveryEnabled: {
          label: 'Включить обнаружение сервиса',
          description: 'Разрешить клиентам в локальной сети находить API узлов CPA через mDNS.',
        },
        discoveryServiceName: {
          label: 'Имя сервиса',
          description:
            'Узел добавляет к имени свой короткий ID. Если имя пустое, используется префикс CPA, например CPA-8F3B.',
          placeholder: 'office',
        },
        discoveryServiceType: {
          label: 'Тип сервиса',
          description: 'Тип сервиса mDNS (service type). Обычно оставьте значение по умолчанию.',
          placeholder: '_ai-gateway._tcp',
        },
        discoverySubtypesJson: {
          label: 'Подтипы сервиса',
          description:
            'Выберите подтипы протоколов API для публикации. Если список пуст, CPA использует подтипы по умолчанию.',
        },
        discoveryInterfacesIncludeJson: {
          label: 'Включаемые интерфейсы',
          description:
            'По одному имени интерфейса на строку; broadcast только на этих интерфейсах. Пустой массив означает без ограничений.',
        },
        discoveryInterfacesExcludeJson: {
          label: 'Исключаемые интерфейсы',
          description:
            'По одному имени интерфейса на строку; эти интерфейсы не участвуют в broadcast.',
        },
        discoveryAuthRequired: {
          label: 'Сообщать, что API требует аутентификации',
          description:
            'По умолчанию включено. Значение auth=1 сообщает клиентам, что нужны учётные данные. При отключении CPA публикует auth=0. Меняется только запись обнаружения.',
        },
        managementBaseUrl: {
          label: 'Base URL панели управления',
          description:
            'Внешний URL management, который анонсируется наружу. Пустое значение вычисляется из запроса.',
          placeholder: 'https://admin.example.com',
        },
        userEmailEnabled: {
          label: 'Включить почту пользователей',
          description:
            'Отправлять письма подтверждения и восстановления пароля по настройкам ниже.',
        },
        userEmailPublicUrl: {
          label: 'Публичный URL пользовательского сайта',
          description: 'Внешний базовый URL для callback-ссылок в письмах.',
          placeholder: 'https://home.example.com',
        },
        userEmailFromAddress: {
          label: 'Адрес отправителя',
          description: 'Почтовый адрес отправителя в заголовке From.',
          placeholder: 'no-reply@example.com',
        },
        userEmailFromName: {
          label: 'Имя отправителя',
          description: 'Отображаемое имя в заголовке From письма.',
          placeholder: 'Home Center',
        },
        userEmailSmtpHost: {
          label: 'SMTP хост',
          description: 'Имя хоста или IP SMTP-сервера.',
          placeholder: 'smtp.example.com',
        },
        userEmailSmtpPort: {
          label: 'SMTP порт',
          description:
            'Порт SMTP-сервера (1–65535). 0 означает «не настроено» и использует политику backend.',
          placeholder: '465',
        },
        userEmailSmtpUsername: {
          label: 'Имя пользователя SMTP',
          description: 'Имя пользователя для SMTP auth. Пустое значение отключает аутентификацию.',
        },
        userEmailSmtpPasswordEnv: {
          label: 'Переменная окружения пароля SMTP',
          description:
            'Имя переменной окружения с паролем SMTP; сам пароль не записывается в конфиг.',
          placeholder: 'SMTP_PASSWORD',
        },
        userEmailSmtpStarttls: {
          label: 'Включить STARTTLS',
          description: 'Обновлять SMTP-подключение шифрованием STARTTLS.',
        },
        userEmailVerificationTokenTtl: {
          label: 'TTL токена подтверждения',
          description:
            'Срок действия токена подтверждения email (Go duration). Пустое значение использует значение backend.',
          placeholder: 'По умолчанию backend',
        },
        userEmailResetTokenTtl: {
          label: 'TTL токена сброса',
          description:
            'Срок действия токена сброса пароля (Go duration). Пустое значение использует значение backend.',
          placeholder: 'По умолчанию backend',
        },
        concurrencyCpaHeartbeatTimeout: {
          label: 'Таймаут heartbeat CPA',
          description:
            'Время ожидания, после которого heartbeat CPA считается потерянным (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 3s',
        },
        concurrencyCpaCancelBound: {
          label: 'Граница отмены CPA',
          description:
            'Максимальное время удержания состояния canceling (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 5s',
        },
        concurrencyReclaimGrace: {
          label: 'Льготный период reclaim',
          description:
            'Льготное время до reclaim недоступного credential (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 5s',
        },
        concurrencyCleanupInterval: {
          label: 'Интервал очистки',
          description:
            'Интервал сканирования для очистки состояния параллелизма (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 5s',
        },
        concurrencyReleaseFlushInterval: {
          label: 'Интервал сброса release',
          description:
            'Интервал пакетной записи release параллелизма (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 250ms',
        },
        concurrencyReleaseMaxBackoff: {
          label: 'Максимальный backoff release',
          description:
            'Максимальный backoff между неудачными повторами release (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 2s',
        },
        concurrencyBusyRetryMin: {
          label: 'Мин. интервал повтора при занятости',
          description:
            'Минимальный интервал повтора при конфликте занятости (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 250ms',
        },
        concurrencyBusyRetryMax: {
          label: 'Макс. интервал повтора при занятости',
          description:
            'Максимальный интервал повтора при конфликте занятости (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 1s',
        },
        concurrencyMaxLimit: {
          label: 'Глобальный лимит параллелизма',
          description: 'Глобальная верхняя граница параллельных занятостей (1–1000000).',
        },
        concurrencyLifecycleConfigRevision: {
          label: 'Ревизия конфигурации жизненного цикла',
          description:
            'Ревизия конфигурации жизненного цикла параллелизма, поддерживаемая backend. Только чтение.',
        },
        concurrencyObservationBarrierRevision: {
          label: 'Ревизия барьера наблюдения',
          description:
            'Ревизия барьера наблюдения параллелизма, поддерживаемая backend. Только чтение.',
        },
        inFlightSnapshotInterval: {
          label: 'Интервал снапшотов',
          description:
            'Интервал сбора снапшотов in-flight запросов (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 2s',
        },
        inFlightStaleAfter: {
          label: 'Устаревание снапшота',
          description:
            'Записи in-flight, не обновлявшиеся дольше этого срока, считаются устаревшими (Go duration). Должно быть не меньше 3× интервала снапшотов.',
          placeholder: 'По умолчанию 10s',
        },
        inFlightStagingRetention: {
          label: 'Хранение staging',
          description:
            'Срок хранения staging-данных in-flight (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 1m',
        },
        inFlightMaxPartBytes: {
          label: 'Макс. байт части',
          description: 'Максимум байт для одной части снапшота in-flight.',
        },
        inFlightMaxPartCount: {
          label: 'Макс. число частей',
          description: 'Максимальное число частей в снапшоте in-flight.',
        },
        inFlightMaxRevisionBytes: {
          label: 'Макс. байт ревизии',
          description: 'Максимум байт для одной ревизии снапшота in-flight.',
        },
        inFlightMaxAggregateGroups: {
          label: 'Макс. групп агрегации',
          description: 'Максимальное число групп агрегации в снапшотах in-flight.',
        },
        inFlightMaxDetails: {
          label: 'Макс. записей деталей',
          description: 'Максимальное число записей деталей в снапшотах in-flight.',
        },
        inFlightMaxStringBytes: {
          label: 'Макс. байт строки',
          description: 'Максимум байт для одного строкового поля в снапшотах in-flight.',
        },
        sessionAffinity: {
          label: 'Session affinity',
          description: 'По возможности направлять одну и ту же сессию на один и тот же credential.',
        },
        sessionAffinityRebindOn: {
          label: 'Повторная привязка сессии',
          description: 'Политика действует при включённом Session affinity.',
          description_any:
            'При включённом Session affinity переключение после сбоя привязывает сессию к новым учётным данным. Их используют и последующие запросы.',
          description_quota:
            'При включённом Session affinity временный сбой переключает учётные данные только для текущего запроса. Ошибки квоты, аутентификации или поддержки модели могут изменить привязку сессии.',
          description_never:
            'При включённом Session affinity сессия сохраняет исходные учётные данные до истечения привязки. Если они недоступны, Home повторяет попытку с ними или возвращает ошибку. После истечения привязки Home может выбрать другие данные.',
          options: {
            any: 'При сбое (по умолчанию)',
            quota: 'При отдельных ошибках',
            never: 'Сохранять привязку',
          },
        },
        sessionAffinityTtl: {
          label: 'TTL session affinity',
          description:
            'Срок действия привязок session affinity (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 1h',
        },
        sessionAffinitySubagents: {
          label: 'Session affinity для subagent',
          description:
            'По умолчанию включено. Действует при включённом Session affinity. Дочерняя сессия без привязки может унаследовать учётные данные родительской сессии для того же провайдера и модели. Guardian может использовать последние подходящие учётные данные родителя и для другой модели. При отключении для сессий без привязки действует обычный выбор, а Home перестаёт записывать выбор родителя в историю Guardian. Существующие привязки дочерних сессий и поведение fork сохраняются.',
        },
        streamingKeepaliveSeconds: {
          label: 'Интервал keepalive потока (сек)',
          description:
            'Интервал отправки keepalive для потоковых ответов в секундах. 0 использует политику backend.',
        },
        streamingSendKeepaliveBeforeFt: {
          label: 'Отправлять keepalive до первого токена',
          description:
            'Начинать отправку потоковых keepalive-сигналов клиенту до получения первого токена от upstream.',
        },
        streamingBootstrapRetries: {
          label: 'Повторы запуска потока',
          description: 'Количество повторов, разрешенных на этапе bootstrap потокового запроса.',
        },
        passthroughHeaders: {
          label: 'Passthrough заголовков клиента',
          description: 'Пересылать заголовки клиентского запроса на upstream.',
        },
        nonstreamKeepaliveInterval: {
          label: 'Интервал keepalive non-stream (сек)',
          description:
            'Интервал keepalive для непотоковых запросов в секундах. 0 использует политику backend.',
        },
        pprofEnable: {
          label: 'Включить pprof',
          description: 'Открыть endpoint диагностики Go pprof. Включайте только для диагностики.',
        },
        pprofAddr: {
          label: 'Адрес прослушивания pprof',
          description: 'Адрес прослушивания сервера диагностики pprof.',
          placeholder: '127.0.0.1:6060',
        },
        redisUsageQueueRetentionSeconds: {
          label: 'Хранение очереди usage Redis (сек)',
          description: 'Секунды хранения событий usage в очереди Redis (0–3600).',
        },
        upstreamCodexDisableCloaking: {
          label: 'Отключить маскировку Codex',
          description: 'Не применять клиентскую маскировку к запросам upstream Codex.',
        },
        upstreamCodexStreamBootstrapBuffering: {
          label: 'Буферизация запуска потока Codex',
          description:
            'Буферизовать этап bootstrap потоковых ответов Codex, снижая риск обрезанных потоков.',
        },
        upstreamCodexStreamBootstrapTimeout: {
          label: 'Таймаут запуска потока Codex',
          description:
            'Максимальное ожидание этапа bootstrap потока Codex (Go duration). 0 означает без ограничений.',
          placeholder: '0 — без ограничений',
        },
        upstreamCodexOrphanDelegationCompatibility: {
          label: 'Совместимость orphan delegation',
          description: 'Принимать формы ответов Codex orphan delegation.',
        },
        upstreamCodexModelLevelCooling: {
          label: 'Охлаждение Codex по моделям',
          description: 'Охлаждать учетные данные Codex независимо для каждой модели.',
        },
        upstreamCodexResponseSteering: {
          label: 'Response steering Codex',
          description: 'Разрешить steering-директивы для ответов Codex.',
        },
        clientClaudeShowCodexCommentary: {
          label: 'Показывать ход работы Codex в клиентах Claude',
          description:
            'Клиент увидит открытые сообщения Codex о ходе работы в тексте ответа и при воспроизведении диалога. Сводки рассуждений останутся в блоках размышлений.',
        },
        upstreamClaudeServerSideFallback: {
          label: 'Резервный ответ при отказе модели',
          description:
            'Разрешить Anthropic попробовать запасной вариант, если поддерживаемая модель отказалась отвечать на замаскированный запрос. Параметр fallbacks из запроса или правил тела имеет приоритет.',
        },
        upstreamClaudeSessionDatePinDays: {
          label: 'Фиксация даты сеанса в днях',
          description:
            'Home KV хранит дату сеанса постоянно и игнорирует это значение. При хранении в памяти пустое поле означает 7 дней, а ноль или отрицательное число — 1 час.',
          placeholder: 'По умолчанию в памяти (7 дней)',
        },
        upstreamClaudeNativeEntrypointsJson: {
          label: 'Дополнительные точки входа',
          description:
            'Дополняет встроенный список точек входа. CPA проверяет и другие признаки клиента, прежде чем считать запрос штатным для Claude Code.',
        },
        upstreamClaudeAnthropicBetaStripJson: {
          label: 'Удаляемые флаги Anthropic-Beta',
          description: 'CPA удаляет перечисленные флаги из заголовка перед добавлением новых.',
        },
        upstreamClaudeAnthropicBetaAppendJson: {
          label: 'Добавляемые флаги Anthropic-Beta',
          description:
            'CPA добавляет недостающие флаги в конец заголовка в указанном порядке. На сторонних шлюзах заголовок Anthropic-Beta из учётных данных имеет приоритет.',
        },
        upstreamClaudeInjectDiagnostics: {
          label: 'Добавлять поле диагностики',
          description:
            'По умолчанию CPA добавляет поле diagnostics в тело совместимых замаскированных запросов к Anthropic и соответствующий флаг cache-diagnosis.',
        },
        upstreamClaudeClientRequestId: {
          label: 'Идентификатор запроса клиента',
          description:
            'Управляет заголовком x-client-request-id в запросах к Claude. Заголовок из учётных данных имеет приоритет.',
          placeholder: 'По умолчанию (создавать ID)',
          description_on:
            'По умолчанию CPA создаёт новый ID для каждого запроса CLI к Anthropic. Для распознанных штатных клиентов сохраняется входящий ID. Заголовок из учётных данных имеет приоритет.',
          description_passthrough:
            'Передаёт входящий ID, только если он задан. Заголовок из учётных данных имеет приоритет.',
          description_off:
            'По умолчанию ID не отправляется. Заголовок из учётных данных продолжает действовать.',
          description_unknown:
            'Консоль не распознаёт значение, сохранённое в Home. Оно сохраняется при других правках. Здесь можно выбрать режим или восстановить значение по умолчанию.',
          unknown: 'Сохранено «{{value}}»',
          options: { on: 'Создавать ID', passthrough: 'Передавать входящий ID', off: 'Выкл.' },
        },
        clientCodexEnableApplyPatch: {
          label: 'Расширить поддержку apply_patch',
          description:
            'По умолчанию Codex видит возможность freeform у моделей, которые объявляют её сами. Включите параметр, чтобы объявлять её и для моделей, поддерживаемых всеми подходящими исполнителями.',
        },
        clientCodexWebSearchCacheEnabled: {
          label: 'Кешировать результаты поиска',
          description:
            'По умолчанию выключено. CPA сохраняет результаты поиска для повторного использования в том же сеансе.',
        },
        clientCodexWebSearchCacheTtl: {
          label: 'Срок хранения',
          description:
            'Попадание в кеш продлевает срок хранения. Введите целые секунды или длительность, например 1800, 30m или 1h30m. Пустое поле или ноль задают 24 часа.',
          placeholder: 'По умолчанию (24 часа)',
          invalid:
            'Введите неотрицательное целое число секунд или длительность, например 1800 или 30m.',
        },
        clientCodexWebSearchCacheLimit: {
          label: 'Лимит записей в памяти',
          description:
            'Пустое поле или ноль задают лимит в 1024 записи в памяти CPA. В Home KV записи удаляются по истечении срока хранения.',
          placeholder: 'По умолчанию (1024 записи)',
          invalid: 'Введите неотрицательное целое число или оставьте поле пустым.',
        },
        upstreamCodexRequestCompression: {
          label: 'Сжимать тела запросов к Codex',
          description:
            'По умолчанию выключено. Обычные OAuth-запросы к официальному серверу ChatGPT Codex могут использовать zstd. Для API-ключей, других серверов и входа через ChatGPT отправляется исходное тело. После HTTP 400 или 415 CPA повторяет запрос один раз с исходным телом.',
        },
        upstreamCodexRequestCompressionMinBytes: {
          label: 'Порог сжатия запроса (байты)',
          description:
            'Сжатие применяется начиная с этого размера. Пустое поле, ноль или отрицательное число задают порог в 1024 байта.',
          placeholder: 'По умолчанию (1024 байта)',
        },
        upstreamCodexWebsocketCompression: {
          label: 'Сжатие WebSocket',
          description:
            'По умолчанию включено. CPA согласует permessage-deflate на входящих и исходящих соединениях Codex WebSocket.',
        },
        oauthCodexSigninIdentifier: {
          label: 'Идентификатор входа Codex',
          description:
            'CPA использует это значение для agent_name_hint при входе через ChatGPT и как префикс User-Agent в запросах к API. Пустое поле задаёт CLIProxyAPI.',
          placeholder: 'По умолчанию (CLIProxyAPI)',
        },
        clientCodexOptimizeMultiAgentV2: {
          label: 'Оптимизация multi-agent V2',
          description: 'Применять оптимизации V2 к multi-agent запросам Codex со стороны клиента.',
        },
        upstreamClaudeModelLevelCooling: {
          label: 'Охлаждение Claude по моделям',
          description: 'Охлаждать учетные данные Claude независимо для каждой модели.',
        },
        upstreamClaudeToolSearch: {
          label: 'Поиск инструментов Claude',
          description: 'Включить возможность tool search на upstream Claude.',
        },
        upstreamClaudeDisableCloakMode: {
          label: 'Отключить cloak mode Claude',
          description: 'Выключить cloak mode на upstream Claude.',
        },
        upstreamClaudeDisableCloakingModelList: {
          label: 'Отключить список моделей маскировки',
          description: 'Не отправлять список моделей маскировки на upstream.',
        },
        upstreamClaudeHeaderUserAgent: {
          label: 'Claude User-Agent',
          description:
            'Заголовок User-Agent по умолчанию для upstream Claude. Пустое значение использует значение backend.',
        },
        upstreamClaudeHeaderPackageVersion: {
          label: 'Заголовок package-version Claude',
          description:
            'Заголовок package-version по умолчанию для upstream Claude. Пустое значение использует значение backend.',
        },
        upstreamClaudeHeaderRuntimeVersion: {
          label: 'Заголовок runtime-version Claude',
          description:
            'Заголовок runtime-version по умолчанию для upstream Claude. Пустое значение использует значение backend.',
        },
        upstreamClaudeHeaderOs: {
          label: 'Заголовок os Claude',
          description:
            'Заголовок os по умолчанию для upstream Claude. Пустое значение использует значение backend.',
        },
        upstreamClaudeHeaderArch: {
          label: 'Заголовок arch Claude',
          description:
            'Заголовок arch по умолчанию для upstream Claude. Пустое значение использует значение backend.',
        },
        upstreamClaudeHeaderTimeout: {
          label: 'Заголовок timeout Claude',
          description:
            'Заголовок timeout по умолчанию для upstream Claude. Пустое значение использует значение backend.',
        },
        upstreamClaudeHeaderTimezone: {
          label: 'Заголовок timezone Claude',
          description:
            'Заголовок timezone по умолчанию для upstream Claude. Пустое значение использует значение backend.',
        },
        upstreamClaudeHeaderStabilizeDeviceProfile: {
          label: 'Стабилизация профиля устройства',
          description:
            'Управляет стабильностью заголовков профиля устройства Claude. «Не задано» использует политику backend.',
        },
        upstreamXaiInjectXSearch: {
          label: 'Внедрение X Search в xAI',
          description: 'Внедрять возможность X Search в запросы upstream xAI.',
        },
        oauthAutoRefreshWorkers: {
          label: 'Параллельное автообновление OAuth',
          description:
            'Сколько учётных данных OAuth Home может обновлять одновременно. При пустом поле, нуле или отрицательном целом числе используется 16. Изменения применяются при сохранении. Текущие обновления завершаются.',
          placeholder: 'По умолчанию (16)',
        },
        oauthAuthDir: {
          label: 'Каталог OAuth auth',
          description: 'Каталог хранения OAuth file credentials.',
          placeholder: '~/.cli-proxy-api',
        },
        oauthCodexHeaderUserAgent: {
          label: 'Codex User-Agent',
          description:
            'Заголовок User-Agent по умолчанию для OAuth upstream Codex. Пустое значение использует значение backend.',
        },
        oauthCodexHeaderBetaFeatures: {
          label: 'Заголовок beta-features Codex',
          description:
            'Заголовок beta-features для OAuth upstream Codex. Пустое значение использует значение backend.',
        },
        liveMediaRelayEnabled: {
          label: 'Включить live media relay',
          description: 'Включить live media (WebRTC) relay Codex.',
        },
        liveMediaRelayMaxSessions: {
          label: 'Макс. сессий relay',
          description:
            'Максимум параллельных сессий live media relay. 0 использует значение backend 32.',
        },
        liveMediaRelayDisablePrivateRemoteIps: {
          label: 'Запретить приватные remote IP',
          description: 'Отклонять приватные remote IP в live media relay.',
        },
        liveMediaRelayPublicIp: {
          label: 'Публичный IP',
          description:
            'Публичный IP, анонсируемый relay. Пустое значение определяет его автоматически.',
        },
        liveMediaRelayUdpPortMin: {
          label: 'Нижняя граница UDP-портов',
          description:
            'Нижняя граница диапазона UDP-портов relay. Должна настраиваться вместе с верхней границей.',
        },
        liveMediaRelayUdpPortMax: {
          label: 'Верхняя граница UDP-портов',
          description:
            'Верхняя граница диапазона UDP-портов relay. Должна настраиваться вместе с нижней границей.',
        },
        liveMediaRelayIceServersJson: {
          label: 'Серверы ICE',
          description:
            'JSON-массив серверов STUN/TURN. Внимание: при чтении JSON маскирует username/credential; существующие ключи сохраняются только у записей с неизменными urls. При изменении urls ключи нужно ввести заново.',
        },
        devinLiteralReplacements: { label: 'Замена фраз (Devin)' },
        devinPatternReplacements: { label: 'Замена по выражению (Devin)' },
        devinSensitiveWordsJson: {
          label: 'Удаление строк с указанными словами',
          description:
            'Devin удаляет всю строку системной инструкции, если она содержит указанное слово, к которому не применилось правило замены.',
        },
        oauthRequestScopedErrorsJson: {
          label: 'Правила ошибок request-scoped',
          description:
            'Правила обработки ошибок, сгруппированные по provider. Каждое правило имеет форму {status, match[], match-regexr[], action}.',
          placeholder: '{}',
        },
        antigravityTosPauseWindow: {
          label: 'Длительность паузы при нарушении условий',
          description:
            'Home приостанавливает выдачу учётных данных из всего пула Antigravity на этот срок, если Google RPC вернёт 403 PERMISSION_DENIED с причиной TOS_VIOLATION в поле ErrorInfo.reason. Укажите срок, например 30m или 1h30m, либо 0 для отключения. Пустое поле восстанавливает значение по умолчанию.',
          placeholder: '0 (по умолчанию отключено)',
          invalid:
            'Введите допустимую положительную длительность, например 30m или 1h30m, либо 0 для отключения.',
        },
        antigravityCredits: {
          label: 'Antigravity credits',
          description: 'Включить поведение биллинга Antigravity credits.',
        },
        antigravitySignatureCacheEnabled: {
          label: 'Кэш подписей',
          description:
            'Управление кэшированием подписей запросов Antigravity. «Не задано» использует политику backend.',
        },
        antigravitySignatureBypassStrict: {
          label: 'Строгий обход подписи',
          description:
            'Управление строгим обходом проверки подписи Antigravity. «Не задано» использует политику backend.',
        },
        antigravityConnPoolEnabled: {
          label: 'Пул соединений',
          description: 'Использовать постоянный пул соединений для upstream Antigravity.',
        },
        antigravityConnPoolIdleTimeout: {
          label: 'Таймаут простоя пула',
          description:
            'Максимальное время хранения простаивающих соединений (Go duration), не более 210s. Пустое значение использует значение backend.',
          placeholder: 'Не более 210s',
        },
        antigravityConnPoolMaxIdleConnsPerHost: {
          label: 'Макс. простаивающих соединений на хост',
          description: 'Максимум простаивающих соединений, которые пул хранит для каждого хоста.',
        },
        multimediaDisableImageGeneration: {
          label: 'Режим генерации изображений',
          description: 'Управляет обработкой запросов генерации изображений.',
          options: {
            false: 'Оставить включенной (false)',
            true: 'Отключена (true)',
            chat: 'Преобразовать в чат (chat)',
            passthrough: 'Прямая пересылка (passthrough)',
          },
        },
        multimediaGptImage2BaseModel: {
          label: 'Базовая модель GPT Image 2',
          description: 'Базовая модель, используемая для перезаписи генерации изображений.',
          placeholder: 'По умолчанию gpt-5.4-mini',
        },
        multimediaVideoResultAuthCacheTtl: {
          label: 'TTL кэша авторизации видео',
          description:
            'Срок кэширования данных авторизации результатов видео (Go duration). Пустое значение восстанавливает значение backend.',
          placeholder: 'По умолчанию 3h',
        },
      },
      routingStrategies: {
        'round-robin': 'Round robin',
        'weighted-round-robin': 'Weighted round robin',
        'fill-first': 'Fill first',
        unknown: 'Неизвестно',
      },
      token: {
        keep: 'Задан, оставьте поле пустым',
        enter: 'Введите токен',
        pendingClear: 'Будет удалён при сохранении',
        clear: 'Удалить токен',
        undoClear: 'Отменить удаление',
        setting: 'Задать токен',
        replacing: 'Заменить токен',
        removing: 'Удалить сохранённый токен',
      },
      antigravityPauseStatus: {
        loading: 'Проверяем состояние пула…',
        idle: 'Пул Antigravity не приостановлен.',
        paused: 'Пул приостановлен. Ожидаемое возобновление выдачи — {{time}}.',
        failed: 'Не удалось проверить текущее состояние пула.',
        unauthorized: 'Подключитесь к Home заново, чтобы проверить состояние пула.',
        forbidden: 'Нет доступа к состоянию пула. Проверьте права на управление.',
        unsupported: 'Этот сервер Home не предоставляет текущее состояние пула.',
        refresh: 'Обновить статус',
      },
      nullableBoolean: {
        defaultOff: 'По умолчанию (выкл.)',
        defaultOn: 'По умолчанию включено',
        unset: 'Не задано (по умолчанию)',
        enabled: 'Включено',
        disabled: 'Отключено',
      },
      stringList: {
        upstreamClaudeNativeEntrypointsJson: {
          placeholder: 'my-ide\nci-runner',
          hint: 'По одной точке входа на строку. Регистр при сопоставлении игнорируется.',
          count: 'Точек входа — {{count}}',
        },
        upstreamClaudeAnthropicBetaStripJson: {
          placeholder: 'interleaved-thinking-2025-05-14',
          hint: 'По одному флагу на строку. Имена сопоставляются точно с учётом регистра.',
          count: 'Флагов — {{count}}',
        },
        upstreamClaudeAnthropicBetaAppendJson: {
          placeholder: 'fine-grained-tool-streaming-2025-05-14',
          hint: 'По одному флагу на строку. Регистр и порядок сохраняются.',
          count: 'Флагов — {{count}}',
        },
        serverAllowHostJson: {
          placeholder: '192.0.2.10\n2001:db8::10',
          hint: 'Введите по одному адресу IPv4 или IPv6 в строке.',
          count: 'Всего IP-адресов в списке: {{count}}',
        },
        serverTrustedProxiesJson: {
          placeholder: '10.0.0.0/8\n192.168.1.10',
          hint: 'По одному IP или CIDR proxy на строку. Пустые строки удаляются при сохранении.',
          count: 'Настроено доверенных proxy: {{count}}',
        },
        discoverySubtypesJson: {
          placeholder: '_chat-completions\n_responses',
          hint: 'По одному mDNS subtype на строку. Пустые строки удаляются при сохранении.',
          count: 'Настроено подтипов: {{count}}',
        },
        discoveryInterfacesIncludeJson: {
          placeholder: 'en0\neth0',
          hint: 'По одному имени интерфейса на строку. Пустые строки удаляются при сохранении.',
          count: 'Включено интерфейсов: {{count}}',
        },
        discoveryInterfacesExcludeJson: {
          placeholder: 'utun0\nawdl0',
          hint: 'По одному имени интерфейса на строку. Пустые строки удаляются при сохранении.',
          count: 'Исключено интерфейсов: {{count}}',
        },
        devinSensitiveWordsJson: {
          placeholder: 'proxy\nAPI',
          hint: 'По одному чувствительному слову на строку. Совпадение без учета регистра; пустые строки удаляются при сохранении.',
          count: 'Настроено чувствительных слов: {{count}}',
        },
      },
      proxyPools: {
        title: 'Proxy pool',
        description:
          'Ведите переиспользуемые proxy-записи и проверяйте подключение. В этой версии они не меняют runtime outbound routing.',
        empty:
          'Proxy-записей пока нет. Создайте запись, чтобы централизованно хранить proxy URL и проверять подключение.',
        error: 'Не удалось загрузить proxy pool. Проверьте доступность backend route.',
        unsupported:
          'Текущий Management API не поддерживает управление proxy pool. Текущий outbound proxy все еще можно редактировать.',
        actions: {
          create: 'Новая proxy-запись',
          save: 'Сохранить proxy-запись',
          refresh: 'Обновить',
          test: 'Тест',
          toggleState: 'Переключить состояние proxy-записи {{name}}',
        },
        columns: {
          name: 'Имя',
          url: 'Proxy URL',
          state: 'Состояние',
          scope: 'Scope',
          priority: 'Приоритет',
          lastTest: 'Последний тест',
          note: 'Примечание',
        },
        common: {
          actions: 'Действия',
          copy: 'Копировать',
          edit: 'Изменить',
          delete: 'Удалить',
          enabled: 'Включено',
          disabled: 'Отключено',
          na: 'Не тестировалось',
        },
        scope: {
          global: 'Глобально',
        },
        testResults: {
          passed: 'Успешно',
          failed: 'Ошибка',
          untested: 'Не тестировалось',
        },
        sheet: {
          createTitle: 'Новая proxy-запись',
          editTitle: 'Изменить proxy-запись',
          description:
            'Proxy-записи используются для централизованного ведения и тестов подключения. В этой версии они не участвуют в runtime routing.',
        },
        form: {
          identity: 'Данные proxy',
          identityHint: 'Укажите proxy-запись для идентификации и тестов подключения.',
          name: 'Имя',
          url: 'Proxy URL',
          urlHint: 'Поддерживаются URL http, https, socks5 или socks5h.',
          recordState: 'Состояние записи',
          recordStateHint:
            'Состояние включения только помечает доступность записи; оно не означает, что runtime выберет этот proxy.',
          enabled: 'Состояние включения',
          priority: 'Приоритет',
          priorityHint:
            'Сохраняемое целое число; в этой версии оно не влияет на runtime proxy priority или outbound routing.',
          scope: 'Scope',
          note: 'Примечание',
        },
        validation: {
          nameRequired: 'Имя обязательно.',
          urlRequired: 'Proxy URL обязателен.',
          urlInvalid: 'Proxy URL должен быть корректным URL http, https, socks5 или socks5h.',
          priorityInvalid: 'Приоритет должен быть целым числом.',
        },
        delete: {
          title: 'Удалить proxy-запись?',
          description:
            'Удалить proxy-запись {{name}}? После удаления эта запись больше не будет доступна для тестов подключения или будущего выбора в конфигурации.',
        },
        toast: {
          copied: 'Скопировано.',
          created: 'Proxy-запись создана.',
          updated: 'Proxy-запись обновлена.',
          tested: 'Тест подключения proxy завершен.',
          deleted: 'Proxy-запись удалена.',
          actionFailed: 'Действие не выполнено. Проверьте ответ backend API.',
        },
      },
      pluginStoreSources: {
        placeholder: 'https://example.com/cliproxy-plugins/registry.json',
        hint: 'Один registry.json URL на строку. Пустые строки игнорируются при сохранении.',
        count: 'Сторонних источников настроено: {{count}}',
      },
      antigravitySensitiveWords: {
        placeholder: 'proxy\nAPI',
        hint: 'Одно чувствительное слово на строку. Регистр не учитывается, пустые строки игнорируются при сохранении, слова короче 2 символов игнорируются backend.',
        count: 'Чувствительных слов настроено: {{count}}',
      },
      payload: {
        summaryTitle: 'Преобразование запросов',
        impactSummary: 'Модели · <models>{{targets}}</models>',
        emptyRootWarning: 'После сохранения все правила преобразования запросов будут удалены.',
        totalRules: 'Правил: {{count}}',
        moreTargets: 'и еще {{count}}',
        noTargets: 'Модель не выбрана',
        models: 'Сопоставляемые модели',
        params: 'Записываемые параметры',
        removeParams: 'Удаляемые параметры',
        modelName: 'Имя модели',
        modelNameHelp: 'Укажите имя модели или wildcard-шаблон, например gpt-*.',
        modelNamePlaceholder: 'gpt-*',
        protocol: 'Protocol',
        protocolHelp: 'Протокол после преобразования запроса, например responses.',
        anyProtocol: 'Любой protocol',
        advancedMatchers: 'Расширенные условия',
        hideAdvancedMatchers: 'Скрыть расширенные',
        advancedMatchersSummary:
          'Уточните условия по исходному протоколу, заголовкам или полям тела запроса.',
        fromProtocol: 'Source protocol',
        fromProtocolHelp:
          'Protocol до преобразования запроса. Оставьте пустым, чтобы не ограничивать source.',
        headers: 'Request Headers',
        addHeader: 'Добавить Header',
        headerName: 'Имя Header',
        headerNameHelp: 'Имя Header, который должен присутствовать в запросе.',
        headerNamePlaceholder: 'X-Client-Tier',
        headerValue: 'Значение Header',
        headerValueHelp: 'Поддерживает backend wildcard matching.',
        headerValuePlaceholder: 'tenant-*',
        matchConditions: 'Должно совпадать',
        notMatchConditions: 'Не должно совпадать',
        addCondition: 'Добавить условие',
        conditionPath: 'Путь JSON для условия',
        conditionPathHelp: 'Укажите путь gjson/sjson к полю для проверки.',
        conditionPathPlaceholder: 'metadata.client',
        conditionValue: 'Значение условия',
        conditionValueHelp: 'Значение по этому path должно удовлетворять условию match.',
        existPaths: 'Должно существовать',
        notExistPaths: 'Не должно существовать',
        addPath: 'Добавить path',
        paramPath: 'Путь JSON',
        paramPathHelp: 'Укажите поле для записи с помощью пути gjson/sjson.',
        filterParamPathHelp: 'Укажите путь к полю, которое нужно удалить из тела запроса.',
        paramPathPlaceholder: 'reasoning.effort',
        paramValue: 'Значение параметра',
        paramValueHelp: 'Значение сохраняется с выбранным типом.',
        valueType: 'Тип значения',
        valueTypeHelp: 'Выберите строку, число, логическое значение или JSON.',
        rawValueHelp:
          'Введите каждое значение в формате JSON. Строки заключайте в двойные кавычки.',
        rawValuePlaceholder: '{"type":"object"}',
        jsonValuePlaceholder: '{"key":"value"}',
        booleanTrue: 'true',
        booleanFalse: 'false',
        addRuleTitle: 'Выберите действие для запроса',
        addRuleDescription:
          'Выберите заполнение, переопределение, замену текста или удаление параметра.',
        addRule: 'Добавить еще одно правило',
        draftBlockingHint: 'Завершите текущее правило, затем можно добавить новое.',
        viewExistingRules: 'Открыть существующие: {{count}}',
        removeRule: 'Удалить правило',
        duplicateRule: 'Дублировать правило',
        restoreRule: 'Восстановить',
        removedRuleNotice: 'Из категории «{{section}}» удалено одно правило.',
        addModel: 'Добавить модель',
        addParam: 'Добавить параметр',
        completeCurrentModelFirst:
          'Сначала заполните имя текущей модели, затем добавьте следующую.',
        completeCurrentHeaderFirst:
          'Сначала заполните имя текущего Header, затем добавьте следующий.',
        completeCurrentConditionFirst:
          'Перед добавлением следующего условия введите путь JSON для текущего.',
        completeCurrentPathFirst: 'Сначала заполните текущий path, затем добавьте следующий.',
        remove: 'Удалить',
        needsAttention: 'Проблем: {{count}}',
        draftCount: 'Правил для завершения: {{count}}',
        groupingHint:
          'Добавляйте несколько параметров в одно совпадение model/protocol. Новое правило нужно только для другого совпадения.',
        emptyRules: 'Правила не настроены.',
        emptyParams: 'В этом правиле пока нет параметров.',
        emptyFilterParams: 'В этом правиле пока нет параметров для удаления.',
        emptyHeaders: 'У этой модели нет Header conditions.',
        emptyConditions: 'У этой модели нет условий match по значению payload.',
        emptyExistPaths: 'У этой модели нет обязательных существующих path.',
        emptyNotExistPaths: 'У этой модели нет обязательных отсутствующих path.',
        ruleTitle: 'Правило {{index}}',
        ruleSummary: 'Моделей: {{models}} · параметров: {{params}}',
        preview: 'Просмотр JSON конфигурации',
        workspace: {
          readOnly: 'Только чтение',
          readOnlyHint:
            'Это правило использует настройки вне возможностей формы. При сохранении других изменений оно сохраняется в исходном виде.',
          categoryLabels: {
            fill: 'Заполнение',
            override: 'Перезапись',
            replace: 'Замена',
            filter: 'Удаление',
          },
          categories: 'Категории изменения запросов',
          draftNotice:
            'Незавершённых правил: {{count}}. Завершите или отмените их перед сохранением.',
          goToDraft: 'Проверить черновики',
          addRule: 'Добавить правило',
          incomplete: 'Не завершено',
          unsavedRule: 'Ещё не сохранено',
          discardNew: 'Отменить добавление',
          discardTitle: 'Отменить добавление правила?',
          discardDescription:
            'Это правило ещё не сохранено. После отмены его можно добавить заново.',
          executionPosition: 'Порядок: {{position}}',
          valueMode: 'Способ ввода параметров',
          typedMode: 'Значения по типам',
          rawMode: 'Ввод в JSON',
          valueModeHelp:
            'Способ ввода общий для всех параметров. При смене сохраняются пути и значения.',
          modeOrder: 'Сначала выполняются правила по типам, затем правила JSON.',
          modeMovesLast: 'Правило выполнится последним в новой группе.',
          ruleMoved: 'Новая позиция правила — {{position}}.',
          orderHints: {
            fill: 'Для одного пути используется первое значение.',
            override: 'Для одного пути используется последнее значение.',
            replace: 'Подходящие правила выполняются сверху вниз.',
            filter:
              'Выполняется после замены текста. Удаляет подходящие поля; раннее удаление может повлиять на условия последующих правил.',
          },
          emptyHints: {
            fill: 'Например, задать temperature, если параметр отсутствует.',
            override:
              'Например, задайте фиксированное значение temperature для каждого подходящего запроса.',
            replace: 'Например, заменить foo на bar в сообщениях пользователя.',
            filter: 'Например, удалите metadata.debug из подходящих запросов.',
          },
        },
        valueTypes: {
          string: 'String',
          number: 'Number',
          boolean: 'Boolean',
          json: 'JSON',
        },
        valuePlaceholders: {
          string: 'high',
          number: '32768',
        },
        validation: {
          headerDuplicate: 'В этом правиле модели уже используется такой заголовок.',
          precision: 'При вводе по типу это число потеряет точность.',
          number: 'Введите корректное число.',
          boolean: 'Выберите true или false.',
          json: 'Введите корректный JSON.',
          headerName: 'Имя Header не может быть пустым.',
          conditionPath: 'Введите путь JSON для условия.',
          pathRequired: 'Path не может быть пустым.',
        },
        replace: {
          targets: {
            user: 'Сообщения пользователя (user)',
            system: 'Системные сообщения (system)',
            developer: 'Сообщения разработчика (developer)',
            paths: 'Пути GJSON',
          },
          addPath: 'Добавить путь GJSON',
          removePath: 'Удалить путь GJSON {{index}}',
          previewRegex:
            'Шаг {{index}} использует Go RE2. Проверьте этот шаг и результат последующих замен в CPA.',
          regexHint:
            'Используйте синтаксис Go RE2. В тексте замены $1 или ${1} вставляет группу захвата. CPA пропускает шаг с пустым или недопустимым выражением.',
          entryPattern: 'Выражение Go RE2 на шаге {{index}}',
          pattern: 'Регулярное выражение',
          regex: 'Выражение Go RE2',
          literal: 'Точный текст',
          entryKind: 'Способ поиска на шаге {{index}}',
          rolePositions: '{{role}} · позиции {{positions}}',
          allRoleMessages: '{{role}} · все сообщения',
          pathSummary: 'Пути GJSON ({{count}})',
          pathEntry: 'Путь GJSON {{index}}',
          pathsHint:
            'Пути отсчитываются от корня запроса. CPA изменяет существующие строковые поля и обрабатывает каждый найденный путь один раз на правило.',
          systemHint:
            'Системная инструкция верхнего уровня считается одним сообщением system. Если текст developer включён в системное сообщение, выберите system.',
          allMessages: 'Все сообщения этой роли',
          messageScope: 'Выбор сообщений',
          actionSummary: '{{from}} → {{to}}',
          deleteSummary: 'Удалить {{from}}',
          moveStepUp: 'На шаг раньше',
          moveStepDown: 'На шаг позже',
          stepOrderHelp: 'Следующий шаг обрабатывает результат предыдущего.',
          stepMoved: 'Новая позиция шага — {{position}}.',
          localOnly: 'Пример текста не отправляется на сервер',
          showSteps: 'Показать результаты шагов',
          unchanged: 'Текст на этом шаге не изменился',

          target: 'Где заменять текст',
          selectedPositions: 'Выбрать по номеру',
          positions: 'Номера сообщений',
          positionsPlaceholder: 'Например 1, 2',
          positionsHint:
            'Позиции отсчитываются с 1 среди сообщений этой роли в итоговом запросе. Учитываются и сообщения без доступного для замены текста.',
          replacements: 'Замены',
          entryTitle: 'Шаг {{index}}',
          deletesText: 'Удаляет найденный текст',
          moveUp: 'Выполнить раньше',
          moveDown: 'Выполнить позже',
          moveEntryUp: 'Выполнить шаг {{index}} раньше',
          moveEntryDown: 'Выполнить шаг {{index}} позже',
          removeEntry: 'Удалить шаг {{index}}',
          from: 'Найти текст',
          to: 'Заменить на',
          entryFrom: 'Шаг {{index}}: найти текст',
          entryTo: 'Шаг {{index}}: заменить на',
          fromPlaceholder: 'Точный текст для поиска',
          toPlaceholder: 'Оставьте пустым, чтобы удалить найденный текст',
          addEntry: 'Добавить замену',
          literalHint: 'Точное совпадение с учётом регистра, пробелов и переносов строк.',
          deleteDescription: 'Изменение вступит в силу после сохранения настроек.',
          confirmDelete: 'Подтвердить удаление',
          previewTitle: 'Проверить на примере',
          previewHint:
            'На примере последовательно выполняются точные замены текста. CPA проверяет условия модели, роли, позиции и пути GJSON в реальном запросе.',
          previewRule: 'Правило для проверки',
          previewInput: 'Пример текста',
          previewOutput: 'Результат для примера',
          previewPlaceholder: 'Введите пример текста',
          previewTooLarge:
            'Предпросмотр слишком велик. Сократите пример текста или уменьшите число замен.',
          previewIncomplete: 'Заполните текст для точного поиска, чтобы проверить пример.',
          previewEmpty: 'Введите пример текста, чтобы увидеть результат.',
          emptyResult: '(Пустой текст)',
          ruleSummary: 'Моделей: {{models}} · шагов замены: {{count}}',
          moveRuleUp: 'Выполнить правило {{index}} раньше',
          moveRuleDown: 'Выполнить правило {{index}} позже',
          draftHint: 'Укажите модель и текст поиска перед сохранением правила.',
          removeRuleTitle: 'Удалить правило {{index}}',
          groupingHint:
            'Правила и замены выполняются сверху вниз. Каждый шаг обрабатывает результат предыдущего. Для другой области сопоставления добавьте отдельное правило.',
        },
        ruleIssues: {
          replacePathsRequired: 'Укажите непустой путь GJSON в каждой строке.',
          replacePositionsRequired: 'Укажите позицию или выберите все сообщения этой роли.',
          replacePositionsInvalid: 'Укажите целые номера сообщений от 1, например 1, 2.',
          replaceReplacementRequired: 'Добавьте хотя бы один шаг замены.',
          replaceSourceRequired: 'Введите текст для поиска.',
          modelRequired: 'Укажите модель для сопоставления.',
          paramRequired: 'Добавьте хотя бы один параметр, иначе правило не будет иметь эффекта.',
          paramPathDuplicate: 'В этом правиле уже есть такой путь.',
          paramPathRequired: 'Введите путь JSON для параметра.',
        },
        addRuleActions: {
          replace: 'Заменить текст',
          default: 'Типизированное значение',
          'default-raw': 'Raw JSON',
          override: 'Типизированное значение',
          'override-raw': 'Raw JSON',
          filter: 'Удалить параметр',
        },
        intentOptions: {
          replace: {
            title: 'Замена текста',
          },
          fill: {
            title: 'Заполнить отсутствующее',
          },
          override: {
            title: 'Принудительно перезаписать',
          },
          filter: {
            title: 'Удалить параметр',
          },
        },
        sections: {
          replace: {
            title: 'Замена текста',
            description:
              'Замена текста в выбранных сообщениях или строковых полях итогового запроса к провайдеру. Выполняется после переопределений и до удаления параметров.',
          },
          default: {
            title: 'Заполнение по умолчанию',
            description: 'Задает параметры только если они отсутствуют в payload запроса.',
          },
          'default-raw': {
            title: 'Заполнение Raw по умолчанию',
            description:
              'Задает raw JSON-фрагменты только если параметры отсутствуют. Значения должны быть корректным JSON.',
          },
          override: {
            title: 'Правила перезаписи',
            description: 'Всегда задает параметры и перезаписывает существующие значения запроса.',
          },
          'override-raw': {
            title: 'Перезапись Raw',
            description:
              'Всегда задает raw JSON-фрагменты и перезаписывает существующие значения. Значения должны быть корректным JSON.',
          },
          filter: {
            title: 'Фильтр параметров',
            description: 'Удаляет параметры из сопоставленных запросов по JSON path.',
          },
        },
      },
      validation: {
        optionalInteger:
          'Введите целое число в допустимом диапазоне или оставьте поле пустым для значения по умолчанию.',
        invalidField: 'Введите корректное значение.',
        editConflict:
          'Запись изменилась, была удалена или не может быть однозначно определена. Обновите данные перед сохранением.',
        runtimeChanged:
          'Изменяемая настройка обновлена на сервере. Загрузите конфигурацию заново перед редактированием.',
        jsonParseError: 'JSON не удалось разобрать: {{message}}',
        summary: 'Полей требуют внимания: {{count}}',
      },
      modelSettings: {
        provider: 'Провайдер OAuth',
        add: 'Добавить настройку модели',
        empty: 'У провайдера {{provider}} пока нет настроек моделей.',
        name: 'Исходное имя модели',
        nameRequired: 'Введите исходное имя модели.',
        alias: 'Существующий псевдоним (необязательно)',
        limit: 'Контекстное окно (токены)',
        defaultLimit: 'Пусто или 0 — значение модели',
        invalidLimit: 'Введите неотрицательное целое число в допустимом диапазоне.',
        removeRow: 'Удалить настройку модели {{model}}',
      },
      json: {
        remove: 'Удалить',
        unsupportedStructure:
          'Эта config содержит структуру, которую visual editor пока не поддерживает.',
        emptyRows: 'Правила не настроены.',
        aliasChannel: 'Канал псевдонимов',
        customChannel: 'Другой канал',
        moveAlias: 'Переместить псевдоним',
        vertexProtocol: 'Протокол Vertex',
        vertexModes: { auto: 'Автоматически', native: 'Нативный', openapi: 'OpenAPI' },
        addAlias: 'Добавить alias',
        columns: {
          channel: 'Channel',
          name: 'Upstream model',
          alias: 'Client alias',
          displayName: 'Отображаемое имя',
          fork: 'Fork',
          forceMapping: 'force-mapping',
          actions: 'Действия',
        },
        columnDescriptions: {
          channel: 'Auth channel key, например claude, gemini или codex.',
          name: 'Model ID, который фактически отправляется upstream provider.',
          alias: 'Model alias, который может запросить клиент.',
          displayName: 'Необязательное читаемое имя в каталоге моделей (display-name).',
          fork: 'Advanced option. API определяет это только как fork alias behavior; оставьте выключенным, если не нужно.',
          forceMapping:
            'Если включено, response model field записывается как mapped upstream model name.',
        },
        placeholders: {
          channel: 'claude',
          name: 'claude-sonnet-4',
          alias: 'sonnet',
          displayName: 'Claude Sonnet 4',
        },
      },
      oauthExcluded: {
        channelLabel: 'Auth channel',
        reloadModels: 'Перезагрузить модели',
        searchPlaceholder: 'Искать model ID, name или owner',
        selectedCount: 'Правил: {{count}}',
        clearChannel: 'Очистить channel',
        emptyModels: 'Для этого channel пока нет model definitions.',
        emptyFiltered: 'Нет подходящих моделей.',
        rulesPlaceholder: 'Один ID модели или шаблон на строку',
        catalogHint: 'Введите по одному ID модели или шаблону на строку либо выберите модели ниже.',
        manualHint:
          'У этого канала нет статического каталога. Введите по одному ID модели или шаблону на строку.',
        channels: {
          claude: 'Claude',
          gemini: 'Gemini',
          'gemini-interactions': 'Google Interactions',
          vertex: 'Vertex',
          aistudio: 'AI Studio',
          codex: 'Codex',
          kimi: 'Kimi',
          antigravity: 'Antigravity',
          copilot: 'GitHub Copilot',
          devin: 'Devin',
          xai: 'xAI',
          meta: 'Meta',
        },
      },
      diff: {
        title: 'Изменения перед сохранением',
        empty: 'Нет изменений конфигурации для сохранения.',
        visualDescription: 'Настройки с несохранёнными изменениями ({{count}})',
        removed: 'Прежнее значение',
        added: 'Новое значение',
        goToSection: 'Перейти в раздел «{{section}}»',
        expandLines: 'Показать строки без изменений ({{count}})',
        collapseLines: 'Скрыть строки без изменений ({{count}})',
        fullValues: 'Изменений много. Оба значения показаны целиком.',
        sameValue: 'Изменилось только форматирование JSON.',
        replaceSecret: 'Заменить сохранённый секретный ключ',
      },
      confirm: {
        reload: 'Отбросить несохраненные локальные изменения и перезагрузить?',
      },
      confirmDialog: {
        reloadTitle: 'Перезагрузить конфигурацию?',
        discardAndReload: 'Отбросить и перезагрузить',
      },
      toast: {
        saved: 'Конфигурация сохранена.',
        validationFailed: 'Сначала исправьте ошибки валидации.',
      },
    },
    usagePage: {
      tabs: {
        label: 'Использование и запросы',
        overview: 'Обзор',
        requests: 'Записи запросов',
      },
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Usage данные загружаются из Management API. Подключите runtime, чтобы смотреть requests, tokens, cost и credential attribution.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить usage',
        description: 'Проверьте management endpoint, management key и доступность usage API.',
        retry: 'Повторить',
      },
      verdict: {
        ready: {
          title: 'Обзор использования готов',
          badge: 'Для анализа',
          description:
            'Загружены обзор запросов, агрегированные рейтинги и привязка учетных данных выполнения; их можно использовать для оценки запросов, токенов, стоимости и задержки.',
        },
        empty: {
          title: 'Пока нет использования запросов',
          badge: 'Нет данных',
          description:
            'Возможности usage доступны, но в текущем диапазоне нет записей запросов. Измените диапазон или обновите после появления трафика.',
        },
        partial: {
          title: 'Использование загружено частично',
          badge: 'Частично',
          description:
            'Часть областей использования не загрузилась. Страница продолжит показывать доступные факты использования.',
        },
        disabled: {
          title: 'Статистика использования отключена',
          badge: 'Отключено',
          description:
            'Включите статистику использования в системной конфигурации, чтобы непрерывно агрегировать использование запросов.',
        },
        unsupported: {
          title: 'Использование недоступно',
          badge: 'Недоступно',
          description:
            'Текущий runtime не предоставляет возможности учета запросов, поэтому страница не показывает расчетные данные.',
        },
      },
      unavailable: {
        title: 'Usage capabilities недоступны',
        description: '{{mode}} не предоставил request usage routes.',
      },
    },
    observabilityRefresh: {
      mode: {
        live: 'Live',
        auto: 'Автообновление',
      },
      status: {
        paused: {
          live: 'Live-обновление приостановлено',
          auto: 'Автообновление приостановлено',
        },
        unavailable: {
          live: 'Live-обновление недоступно',
          auto: 'Автообновление недоступно',
        },
        retrying: 'Ошибка обновления, автоматическая повторная попытка',
        cadence: 'Проверка каждые {{seconds}} с',
        delayed: 'Нет успешных обновлений {{seconds}} с',
        lastSuccess: 'Последнее обновление: {{time}}',
        withReason: '{{status}}: {{reason}}',
        reason: {
          hidden: 'Продолжится после возврата на страницу',
          offline: 'Продолжится после восстановления сети',
          detail: 'Продолжится после закрытия подробностей',
          nonFirstPage: 'Вернитесь на страницу 1 для продолжения',
          historicalRange: 'Исторический диапазон не обновляется автоматически',
          nonLatestSort: 'Сортируйте от новых к старым для продолжения',
          invalidFilters: 'Исправьте условия фильтрации для продолжения',
          unavailable: 'Источник данных не поддерживает обновление',
          ineligible: 'Обновление недоступно при текущих условиях',
        },
      },
      newItems: 'Новых записей: {{count}}',
      newItemsAtLeast: 'Новых записей не менее {{count}}',
      showNew: 'Показать новые',
    },
    requestEventsPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Подключите runtime, чтобы смотреть отдельные запросы, узлы выполнения, учетные данные, ошибки и связанные журналы.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить записи запросов',
        description: 'Проверьте подключение и повторите попытку.',
        retry: 'Повторить',
      },
      capabilities: {
        events: 'Список запросов',
        details: 'Детали запроса',
        export: 'Экспорт',
      },
      verdict: {
        ready: {
          title: 'Записи запросов готовы',
          badge: 'Для диагностики',
          description:
            'Запросы можно фильтровать по модели, узлу, учетным данным, статусу и задержке.',
        },
        empty: {
          title: 'Записей запросов пока нет',
          badge: 'Нет данных',
          description:
            'В текущем диапазоне нет записей запросов. Измените диапазон или обновите после появления трафика.',
        },
        partial: {
          title: 'Записи запросов загружены частично',
          badge: 'Частично',
          description:
            'Часть записей запросов не загрузилась. Доступные записи останутся видимыми.',
        },
        unsupported: {
          title: 'Записи запросов недоступны',
          badge: 'Недоступно',
          description: '{{mode}} пока не поддерживает просмотр записей запросов.',
        },
      },
      actions: {
        refresh: 'Обновить',
        syncing: 'Синхронизация',
        export: 'Экспорт CSV',
        exportUnsupported: 'Экспорт недоступен',
        downloadRequestLog: 'Скачать журнал запроса',
        viewDetail: 'Детали',
      },
      filters: {
        searchBy: 'Поле поиска',
        searchPlaceholder: 'Поиск: {{field}}',
        searchFields: {
          search: 'Все поля',
          requestId: 'Request ID',
          user: 'Пользователь',
          clientKey: 'Клиентский ключ доступа',
          credentialId: 'Credential / auth index',
        },
        customFrom: 'Начало',
        customTo: 'Конец',
        dateRangeInvalid: 'Время начала не должно быть позже времени окончания.',
        eventType: 'Тип события',
        anyEventType: 'Все типы событий',
        anyProvider: 'Все провайдеры',
        anyModel: 'Все модели',
        anyHome: 'Все Home-узлы',
        anyCpa: 'Все CPA-узлы',
        anyStatusCode: 'Все коды статуса',
        minLatencyPlaceholder: 'Мин. задержка ms',
        maxLatencyPlaceholder: 'Макс. задержка ms',
        latencyRange: 'Диапазон задержки',
        rangeSeparator: 'до',
        rangeInvalid:
          'Диапазон задержки должен содержать неотрицательные целые числа, а минимум не должен превышать максимум.',
        sort: 'Сортировка',
        advanced: 'Расширенные фильтры',
        ranges: {
          '4h': 'Последние 4 часа',
          '12h': 'Последние 12 часов',
          '24h': 'Последние 24 часа',
          today: 'Сегодня',
          yesterday: 'Вчера',
          '7d': 'Последние 7 дней',
          '30d': 'Последние 30 дней',
          '90d': 'Последние 90 дней',
          custom: 'Произвольный диапазон',
        },
        statuses: {
          all: 'Все статусы',
          success: 'Успех',
          failed: 'Ошибка',
        },
        sorts: {
          timestamp_desc: 'Сначала новые',
          timestamp_asc: 'Сначала старые',
          latency_desc: 'Самая высокая задержка',
          latency_asc: 'Самая низкая задержка',
          tokens_desc: 'Больше всего токенов',
          tokens_asc: 'Меньше всего токенов',
          cost_desc: 'Самая высокая стоимость',
          cost_asc: 'Самая низкая стоимость',
          failed_first: 'Сначала ошибки',
        },
      },
      status: {
        success: 'Успех',
        failed: 'Ошибка',
        unknown: 'Неизвестно',
        unknownRequest: 'Неизвестный запрос',
        localHome: 'Локальный Home',
        streaming: 'Поток',
        nonStreaming: 'Без потока',
        yes: 'Да',
        no: 'Нет',
      },
      table: {
        title: 'Записи запросов',
        columnsMenu: 'Видимые колонки',
        ttft: 'TTFT {{value}}',
        emptyTitle: 'Подходящих записей запросов нет',
        emptyDescription:
          'С текущими фильтрами записей запросов нет. Измените диапазон, статус или фильтры узлов.',
        clearFilters: 'Очистить фильтры',
        errorTitle: 'Не удалось загрузить записи запросов',
        unsupportedTitle: 'Записи запросов недоступны',
        unsupportedDescription:
          'Этот runtime пока не поддерживает просмотр записей запросов. Вернитесь к обзору доступных данных использования.',
        range: '{{start}}-{{end}} из {{total}}',
        pageSize: 'Строк на странице',
        previous: 'Назад',
        next: 'Вперед',
        columns: {
          time: 'Время',
          event: 'Событие',
          status: 'Статус',
          model: 'Модель',
          runtime: 'Узел Home',
          client: 'Пользователь',
          userAgent: 'User-Agent',
          credential: 'Учетные данные',
          tokens: 'Токены',
          latency: 'Задержка',
          cost: 'Стоимость (credits)',
          request: 'Request ID',
          error: 'Ошибка',
          actions: 'Действия',
        },
      },
      detail: {
        title: 'Детали запроса',
        loading: 'Загрузка деталей запроса…',
        errorTitle: 'Не удалось загрузить детали запроса',
        requestLogUnavailable: 'У этого запроса нет скачиваемого журнала.',
        tokens: 'Токены',
        toolUsage: 'Использование инструментов',
        error: 'Сводка ошибки',
        payload: 'Сводка payload',
        logExcerpt: 'Фрагмент журнала',
        actions: {
          copy: 'Копировать содержимое',
          copied: 'Скопировано',
          wrapLines: 'Переносить строки',
          preserveLines: 'Сохранять исходные строки',
        },
        fields: {
          eventType: 'Тип события',
          status: 'Статус',
          requestId: 'Request ID',
          upstreamRequestId: 'Upstream request ID',
          model: 'Провайдер / модель',
          endpoint: 'Endpoint',
          home: 'Home-узел',
          cpa: 'CPA-узел',
          user: 'Пользователь',
          clientKey: 'Клиентский ключ доступа',
          userAgent: 'User-Agent',
          credential: 'Учетные данные',
          latency: 'Задержка',
          cost: 'Стоимость',
        },
        tokenFields: {
          inputTokens: 'Вход',
          outputTokens: 'Выход',
          reasoningTokens: 'Рассуждение',
          cachedTokens: 'Кэш',
          cacheReadTokens: 'Чтение кэша',
          cacheCreationTokens: 'Запись кэша',
          totalTokens: 'Всего',
        },
        costBreakdown: {
          total: 'Итого списано',
          input: 'Входные токены',
          imageInput: 'Вход изображений',
          audioInput: 'Аудиовход',
          videoInput: 'Видеовход',
          fileInput: 'Вход файлов',
          cacheRead: 'Чтение кэша',
          cachedText: 'Кэш текста',
          imageCacheRead: 'Кэш изображений',
          audioCacheRead: 'Аудиокэш',
          cacheWrite: 'Запись кэша',
          cacheWrite30m: 'Запись кэша (30m)',
          cacheWrite1h: 'Запись кэша (1h)',
          cacheWrite12h: 'Запись кэша (12h)',
          output: 'Выходные токены',
          reasoning: 'Токены рассуждений',
          imageOutput: 'Выход изображений',
          audioOutput: 'Аудиовыход',
          videoOutput: 'Видеовыход',
          webSearch: 'Веб-поиск',
          webSearchQuery: 'Поисковые запросы',
          webFetch: 'Загрузка страниц',
          xSearch: 'Поиск X',
          codeExecution: 'Выполнение кода',
          fileSearch: 'Поиск файлов',
          documentSearch: 'Поиск документов',
          mcp: 'Инструмент MCP',
          googleMaps: 'Google Карты',
          sourcesUsed: 'Источники',
          serverTools: 'Серверные инструменты',
          images: 'Изображения',
          requestFee: 'Плата за запрос',
          effortMultiplier: 'Множитель рассуждений',
          billingMultiplier: 'Множитель пользователя',
          matchedRule: 'Правило цены',
        },
        toolFields: {
          webSearchCalls: 'Веб-поиск',
          webSearchQueries: 'Поисковые запросы',
          webFetchCalls: 'Загрузка страниц',
          xSearchCalls: 'Поиск X',
          codeExecutionCalls: 'Выполнение кода',
          fileSearchCalls: 'Поиск файлов',
          documentSearchCalls: 'Поиск документов',
          mcpCalls: 'Инструмент MCP',
          googleMapsChunks: 'Google Карты',
          numSourcesUsed: 'Источники',
          imageGenerationCalls: 'Генерация изображений',
        },
        payloadFields: {
          method: 'Метод',
          stream: 'Поток',
          messages: 'Сообщения',
          tools: 'Инструменты',
        },
      },
      toast: {
        exportDownloaded: 'Записи запросов экспортированы.',
        logDownloaded: 'Журнал запроса скачан.',
      },
    },
    callDiagnosticsPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Call diagnostics загружаются из Management API. Подключите runtime, чтобы смотреть realtime state, health attribution и request log files.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить call diagnostics',
        description:
          'Проверьте management endpoint, management key и доступность API call diagnostics.',
        retry: 'Повторить',
      },
      verdict: {
        ready: {
          title: 'Call diagnostics готовы',
          badge: 'Для расследования',
          description:
            'Загружены realtime state, request health, health attribution или request log files для расследования на уровне запроса.',
        },
        partial: {
          title: 'Call diagnostics загружены частично',
          badge: 'Частично',
          description:
            'Некоторые области diagnostics не загрузились. Сначала используйте доступные realtime state, health attribution и request log files.',
        },
        disabled: {
          title: 'Статистика использования отключена',
          badge: 'Отключено',
          description:
            'Realtime state и health attribution зависят от usage statistics. Доступность request log files по-прежнему зависит от file logging.',
        },
        unsupported: {
          title: 'Call diagnostics недоступны',
          badge: 'Недоступно',
          description:
            '{{mode}} не вернул capabilities для realtime state, health attribution или request log files.',
        },
      },
      unavailable: {
        title: 'Call diagnostics capabilities недоступны',
        description:
          '{{mode}} не предоставил routes для realtime state, health attribution или request log files.',
      },
      empty: {
        title: 'Нет данных call diagnostics',
        description:
          'В текущем диапазоне фильтров нет realtime state, health attribution или request log files.',
      },
    },
    logsPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Runtime logs загружаются из Management API. Подключите runtime, чтобы смотреть gateway logs и request error files.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить runtime logs',
        description: 'Проверьте management endpoint, management key и доступность log API.',
        retry: 'Повторить',
      },
      verdict: {
        ready: {
          title: 'Runtime logs доступны',
          badge: 'Читаются',
          description:
            'Таблица runtime logs и файлы request error logs доступны для расследования запросов.',
        },
        partial: {
          title: 'Runtime logs загружены частично',
          badge: 'Частично',
          description:
            'Некоторые области logs не загрузились. Используйте доступные runtime facts и проверьте ошибки.',
        },
        disabled: {
          title: 'File logging отключен',
          badge: 'Отключено',
          description:
            'Log route существует, но file logging выключен. Включите его перед чтением или очисткой runtime logs.',
        },
        errorFilesOnly: {
          title: 'Доступны только request error logs',
          badge: 'Error files',
          description:
            '{{mode}} вернул файлы request error logs, но не предоставил читаемые runtime logs.',
        },
        unsupported: {
          title: 'Log routes недоступны',
          badge: 'Не поддерживается',
          description: '{{mode}} не вернул capabilities для runtime logs или request error logs.',
        },
      },
    },
    usageLogsPage: {
      disconnected: {
        title: 'Подключите runtime управления',
        description:
          'Данные наблюдаемости загружаются из Management API. Подключите runtime, чтобы смотреть использование, диагностику вызовов и журналы runtime.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить данные наблюдаемости',
        description: 'Проверьте management endpoint, management key и маршруты наблюдаемости.',
        retry: 'Повторить',
      },
      header: {
        runtime: 'Среда выполнения: {{mode}}',
        updatedAt: 'Последняя синхронизация: {{time}}',
      },
      actions: {
        refresh: 'Синхронизировать',
        syncing: 'Синхронизация',
        exportFilteredCsv: 'Экспорт',
        exportUnsupported: 'Экспорт недоступен',
        clearLogs: 'Очистить журналы',
        download: 'Скачать',
        downloadRequestLog: 'Скачать журнал запроса',
        viewLogDetail: 'Подробнее',
        viewRecordDetail: 'Детали',
      },
      capabilities: {
        usageOverview: 'Сводка использования',
        usageRecords: 'Записи использования',
        usageAggregates: 'Агрегаты',
        usageProviderHealth: 'Состояние провайдеров',
        usageCredentialHealth: 'Состояние учетных данных',
        usageRealtime: 'Реальное время',
        usageTokenBreakdownV2: 'Каноническая структура токенов',
        requestLogIndex: 'Файлы журналов запросов',
        logs: 'Журналы runtime',
        requestErrorLogs: 'Журналы ошибок',
      },
      tokenAccounting: {
        unavailableTitle: 'Канонический учет токенов еще не готов',
        unavailableDescription:
          'Home еще выполняет backfill Token Accounting v2 или не объявил capability. Графики и статистика токенов скрыты, чтобы не использовать пересекающиеся старые счетчики.',
        unavailableShort: 'Каноническая структура недоступна',
        chartUnavailable:
          'Динамика токенов появится после того, как Home объявит готовность Token Accounting v2.',
        detailUnavailable:
          'Для этого запроса нет объявленной канонической структуры. Старые счетчики ниже доступны только для технической диагностики.',
        inconsistentTitle: 'Некоторые счетчики токенов противоречат друг другу',
        inconsistentDescription:
          'Backend сообщил противоречивые счетчики токенов. Показан только авторитетный итог, а составляющие скрыты.',
        inconsistentShort: 'Счетчики противоречат; показан только итог',
        quality: {
          complete: 'Полная',
          unclassified: 'Без классификации',
          inconsistent: 'Противоречивая',
        },
      },
      issues: {
        title: 'Часть данных не загрузилась',
      },
      issueScopes: {
        runtimeSettings: 'Настройки среды выполнения',
        apiKeyUsage: 'Статистика использования',
        usageOverview: 'Сводка использования',
        usageRecords: 'Записи использования',
        usageAggregates: 'Агрегаты использования',
        usageRecordDetails: 'Детали использования',
        usageExport: 'Экспорт использования',
        usageProviderHealth: 'Состояние провайдеров',
        usageCredentialHealth: 'Состояние учетных данных',
        usageRealtime: 'Снимок реального времени',
        requestEvents: 'Записи запросов',
        requestLogIndex: 'Файлы журналов запросов',
        logs: 'Журналы runtime',
        requestErrorLogs: 'Журналы ошибок',
        clearLogs: 'Очистить журналы',
      },
      filters: {
        range: 'Диапазон',
        status: 'Статус',
        provider: 'Провайдер',
        model: 'Модель',
        credentialType: 'Тип учетных данных',
        homeIp: 'Home-узел',
        endpoint: 'Endpoint',
        statusCode: 'Код статуса',
        minLatencyMs: 'Мин. задержка',
        maxLatencyMs: 'Макс. задержка',
        minAmount: 'Мин. расход',
        maxAmount: 'Макс. расход',
        advanced: 'Расширенные фильтры',
        searchPlaceholder: 'Запрос / пользователь / модель',
        minLatencyPlaceholder: 'Мин. задержка ms',
        maxLatencyPlaceholder: 'Макс. задержка ms',
        minAmountPlaceholder: 'Мин. расход',
        maxAmountPlaceholder: 'Макс. расход',
        rangeInvalid: 'Минимум не должен превышать максимум.',
        customFrom: 'Дата начала',
        customTo: 'Дата окончания',
        dateRangeInvalid: 'Дата начала не должна быть позже даты окончания.',
        anyProvider: 'Все провайдеры',
        anyModel: 'Все модели',
        anyCredentialType: 'Все типы учетных данных',
        anyHomeIp: 'Все Home-узлы',
        anyEndpoint: 'Все endpoint',
        anyStatusCode: 'Все коды статуса',
        ranges: {
          last4h: 'Последние 4 часа',
          last12h: 'Последние 12 часов',
          last24h: 'Последние 24 часа',
          today: 'Сегодня',
          yesterday: 'Вчера',
          last7d: 'Последние 7 дней',
          last30d: 'Последние 30 дней',
          last90d: 'Последние 90 дней',
          custom: 'Пользовательский диапазон',
        },
        statuses: {
          all: 'Все статусы',
          success: 'Успешно',
          failed: 'Ошибка',
        },
        sorts: {
          timestamp_desc: 'Сначала новые',
          timestamp_asc: 'Сначала старые',
          failed_first: 'Сначала ошибки',
          tokens_desc: 'Больше токенов',
          tokens_asc: 'Меньше токенов',
          cost_desc: 'Больше расход',
          cost_asc: 'Меньше расход',
          latency_desc: 'Больше задержка',
          latency_asc: 'Меньше задержка',
        },
      },
      credentialTypes: {
        provider_api_key: 'Ключ провайдера',
        oauth: 'OAuth',
        file_auth: 'Файловая авторизация',
        vertex: 'Vertex',
        unknown: 'Неизвестно',
      },
      kpi: {
        systemHealth: 'Состояние системы',
        requests: 'Запросы',
        cost: 'Расход',
        tokens: 'Всего токенов',
        amountValue: '{{value}} кредитов',
        emptyTitle: 'Пока нет использования',
        emptyDescription: 'В текущем диапазоне нет запросов для сводки.',
        healthMetrics: {
          rpm: 'RPM',
          tpm: 'TPM',
          errorRate: 'Доля ошибок',
          p50Latency: 'Задержка P50',
          attention: 'Требует внимания',
        },
      },
      realtime: {
        title: 'Состояние в реальном времени',
        updatedAt: 'Обновлено {{time}}',
        window: 'Окно {{window}}',
        bucket: 'Интервал {{bucket}}',
        groupBy: 'Группировка: {{group}}',
        latencyDistribution: 'Распределение задержки',
        emptyTitle: 'Нет данных реального времени',
        empty: 'В текущем окне нет диагностических данных реального времени.',
        metrics: {
          rpm: 'RPM',
          tpm: 'TPM',
          errorRate: 'Доля ошибок',
        },
      },
      trend: {
        title: 'Динамика токенов',
        emptyTitle: 'Нет данных тренда',
        unavailable: 'В текущем диапазоне нет данных тренда.',
        accessibility: {
          keyboardInstructions:
            'Сфокусируйтесь на графике и используйте клавиши со стрелками влево и вправо для просмотра интервалов.',
          dataTableCaption: 'Данные о динамике использования токенов',
          time: 'Время',
        },
        overlay: {
          requests: 'Запросы',
          cost: 'Расход',
        },
        tokenSeries: {
          uncachedInput: 'Ввод без кэша',
          cacheRead: 'Чтение кэша',
          cacheWrite: 'Запись кэша',
          nonReasoningOutput: 'Обычный вывод',
          reasoning: 'Рассуждение',
          unclassified: 'Без классификации',
        },
        tooltip: {
          total: 'Всего',
          input: 'Состав ввода',
          output: 'Состав вывода',
        },
      },
      costBreakdown: {
        title: 'Структура расходов',
        totalCost: 'Общий расход',
        blendedRate: 'Смешанная ставка',
        perMillion: '{{value}} / 1M токенов',
        itemDetail: '{{tokens}} токенов · {{basis}}',
        itemBasis: 'Расчетная база: {{basis}}',
        billingBasis: {
          current: 'Текущая',
          estimated: 'Оценка',
        },
        emptyTitle: 'Нет структуры расходов',
        unavailable: 'В текущем диапазоне нет атрибутированной структуры расходов.',
        categories: {
          input: 'Ввод',
          output: 'Вывод',
          cache: 'Кэш',
          reasoning: 'Рассуждение',
          request: 'Запрос',
          other: 'Другое',
        },
      },
      rankings: {
        users: 'Рейтинг пользователей',
        clientKeys: 'Рейтинг клиентских ключей',
        models: 'Рейтинг моделей',
        viewDetail: 'Все',
        viewDetailLabel: 'Посмотреть весь рейтинг',
        hideDetail: 'Скрыть',
        drawerTitle: 'Детали рейтинга: {{group}}',
        drawerDescription:
          'Просмотрите полный рейтинг для текущих фильтров: расходы, запросы, эффективность затрат и качество.',
        groupBy: 'Группировать по',
        metric: 'Метрика',
        showTop50: 'Показать топ-50',
        showTop10: 'Вернуться к топ-10',
        columnsMenu: 'Видимые столбцы',
        columns: {
          rank: 'Ранг',
          name: 'Название',
          amount: 'Расход',
          requests: 'Запросы',
          avgRequestCost: 'Средняя цена запроса',
          costPerMillionTokens: 'Цена за 1M токенов',
          successRate: 'Средняя успешность',
          cacheRate: 'Средняя доля кэша',
          tokens: 'Всего токенов',
          avgLatency: 'Средняя задержка',
        },
        groups: {
          user: 'Пользователь',
          client_key: 'Клиентский ключ',
          credential: 'Исполнительные учетные данные',
          provider: 'Провайдер',
          model: 'Модель',
          endpoint: 'Endpoint',
          home_ip: 'Home-узел',
          executor_type: 'Исполнитель',
          status_code: 'Код статуса',
        },
        metrics: {
          request_count: 'Запросы',
          total_tokens: 'Всего токенов',
          total_amount: 'Расход',
          failed_count: 'Ошибки',
          avg_latency_ms: 'Средняя задержка',
          p95_latency_ms: 'P95 задержки',
        },
        empty: 'В текущем диапазоне нет данных рейтинга.',
      },
      records: {
        title: 'Записи запросов',
        range: '{{start}}-{{end}} из {{total}}',
        emptyTitle: 'Нет записей запросов',
        emptyDescription: 'Нет записей для текущих фильтров.',
        empty: 'Нет записей для текущих фильтров.',
        unavailableTitle: 'Записи запросов недоступны',
        unavailable: 'Записи использования на уровне запроса не открыты.',
        errorTitle: 'Не удалось загрузить записи запросов',
        clearFilters: 'Сбросить фильтры',
        pageSize: 'Строк на странице',
        previous: 'Назад',
        next: 'Вперед',
        ttft: 'TTFT {{value}}',
        columnsMenu: 'Видимые столбцы',
        sortColumn: 'Сортировать {{column}}: {{sort}}',
        clearSortColumn: 'Сбросить сортировку {{column}}',
        columns: {
          time: 'Время',
          status: 'Статус',
          model: 'Модель',
          client: 'Клиент',
          credential: 'Учетные данные',
          tokens: 'Токены',
          performance: 'Производительность',
          cost: 'Расход',
          request: 'Запрос',
          actions: 'Действия',
        },
      },
      requestLogs: {
        title: 'Файлы журналов запросов',
        searchPlaceholder: 'Поиск по Request ID, модели, провайдеру или файлу',
        emptyTitle: 'Нет файлов журналов запросов',
        emptyDescription: 'Нет журналов запросов для текущего поиска.',
        empty: 'Нет журналов запросов для текущих фильтров.',
        clearSearch: 'Сбросить поиск',
        inlineLog: 'Встроенный журнал runtime',
        unavailableFile: 'Для этого запроса нет скачиваемого файла',
        sizeBytes: '{{size}} байт',
        columns: {
          time: 'Время',
          request: 'Request ID',
          model: 'Модель',
          homeIp: 'Home-узел',
          file: 'Файл',
          size: 'Размер',
          actions: 'Действия',
        },
      },
      detail: {
        title: 'Детали запроса',
        loading: 'Загрузка записи использования',
        tokens: 'Разбивка токенов',
        error: 'Сводка ошибки',
        payload: 'Сводка полезной нагрузки',
        logs: 'Фрагмент журнала',
        related: 'Связанные данные',
        noLogExcerpt: 'Фрагмент журнала для этого запроса не был возвращен.',
        requestLogUnavailable: 'Для этой записи нет доступного журнала запроса.',
        downloadingRequestLog: 'Скачивание',
        technicalMetadata: 'Технические метаданные',
        technicalTokenCounters: 'Старые счетчики токенов',
        technicalTokenCountersDescription:
          'Эти исходные счетчики могут пересекаться и сохранены только для диагностики протокола. Их нельзя складывать.',
        requestLogStatuses: {
          local: 'Доступен локально',
          remote: 'Доступен с удаленного Home',
          unavailable: 'Недоступен',
        },
        downloadErrors: {
          notFound: 'Журнал запроса не существует или уже очищен.',
          remoteUnavailable: 'Целевой Home сейчас недоступен. Повторите попытку позже.',
          unauthorized: 'Текущий Management Key не позволяет скачать этот журнал.',
          generic: 'Не удалось скачать журнал запроса. Повторите попытку позже.',
        },
        actions: {
          copy: 'Копировать содержимое',
          copied: 'Скопировано',
          wrapLines: 'Переносить строки',
          preserveLines: 'Сохранять исходные строки',
        },
        fields: {
          requestId: 'Request ID',
          usageId: 'Usage ID',
          status: 'Статус',
          homeIp: 'Home-узел',
          client: 'Клиентский пользователь',
          clientKey: 'Клиентский ключ',
          clientIp: 'IP клиента',
          credential: 'Исполнительные учетные данные',
          authIndex: 'Индекс учетных данных',
          model: 'Модель',
          endpoint: 'Endpoint',
          latency: 'Задержка',
          ttft: 'TTFT',
          billing: 'Списанная сумма',
          chargeId: 'Charge ID',
        },
        tokenFields: {
          input: 'Ввод',
          output: 'Вывод',
          reasoning: 'Рассуждение',
          uncachedInput: 'Ввод без кэша',
          cacheRead: 'Чтение кэша',
          cacheCreate: 'Запись кэша',
          cacheWrite: 'Запись кэша',
          nonReasoningOutput: 'Обычный вывод',
          unclassified: 'Без классификации',
          quality: 'Качество учета',
          total: 'Итого',
        },
        tokenGroups: {
          input: 'Состав ввода',
          output: 'Состав вывода',
        },
        legacyTokenFields: {
          input: 'Исходный input_tokens',
          output: 'Исходный output_tokens',
          reasoning: 'Исходный reasoning_tokens',
          cached: 'Исходный cached_tokens',
          cacheRead: 'Исходный cache_read_tokens',
          cacheCreate: 'Исходный cache_creation_tokens',
          total: 'Исходный total_tokens',
        },
        payloadFields: {
          method: 'Метод',
          stream: 'Поток',
          messages: 'Сообщения',
          tools: 'Инструменты',
        },
        relatedFields: {
          requestLog: 'Журнал запроса',
          requestLogHomeIp: 'Home-узел журнала',
          downloadUrl: 'Путь API для скачивания',
        },
      },
      credentials: {
        title: 'Использование исполнительных учетных данных',
        range: '{{start}}-{{end}} из {{total}}',
        emptyTitle: 'Нет использования учетных данных',
        empty: 'В этом диапазоне нет атрибутированного использования учетных данных.',
        unavailableTitle: 'Использование учетных данных недоступно',
        unavailable: 'Агрегаты использования учетных данных не открыты.',
        errorTitle: 'Не удалось загрузить использование учетных данных',
        pageSize: 'Строк на странице',
        previous: 'Назад',
        next: 'Далее',
        columnsMenu: 'Видимые столбцы',
        sortColumn: 'Сортировать {{column}}: {{direction}}',
        clearSortColumn: 'Сбросить сортировку {{column}}',
        sortDirections: {
          desc: 'по убыванию',
          asc: 'по возрастанию',
        },
        failedShort: 'ошибок',
        deltaTooltip: '{{value}} к предыдущему периоду',
        deltaLabel: '{{value}} к предыдущему периоду',
        cacheRate: 'Кэш {{value}}',
        quotaUnavailable: 'Нет окна квоты',
        quotaTokens: '{{used}} / {{limit}} токенов',
        quotaWindowLabels: {
          hours: '{{count}} ч',
          days: '{{count}} дн',
          weekly: 'Еженедельно',
          window: 'Окно',
        },
        quotaModes: {
          estimated: 'Оценка',
        },
        statuses: {
          active: 'Активно',
          enabled: 'Включено',
          disabled: 'Отключено',
          inactive: 'Неактивно',
          unavailable: 'Недоступно',
          error: 'Ошибка',
          failed: 'Сбой',
          warning: 'Требует внимания',
          limited: 'Ограничено',
          unknown: 'Неизвестный статус',
        },
        columns: {
          credential: 'Учетные данные',
          provider: 'Провайдер',
          status: 'Источник / статус',
          requests: 'Запросы',
          tokens: 'Токены',
          cost: 'Расход',
          quota: 'Окна квот',
          lastUsed: 'Последнее использование',
        },
      },
      activity: {
        title: 'Временная шкала состояния запросов',
        summary:
          '{{activeBuckets}} / {{totalBuckets}} активных интервалов · {{requests}} запросов · {{successRate}} успешно',
        emptyTitle: 'Нет временной шкалы состояния',
        unavailable: 'Интервалы активности недоступны.',
        range: '{{from}}–{{to}} · {{interval}}',
        matrixLabel: 'Матрица состояния запросов',
        interval: {
          minute: 'По минутам',
          hour: 'По часам',
          day: 'По дням',
          week: 'По неделям',
        },
        status: {
          healthy: 'Норма',
          degraded: 'Снижение',
          unavailable: 'Недоступно',
          empty: 'Нет трафика',
          unknown: 'Неизвестно',
        },
      },
      health: {
        title: 'Атрибуция состояния',
        summary: '{{count}} элементов · {{issues}} требуют внимания · окно {{window}}',
        unavailableTitle: 'Атрибуция состояния недоступна',
        unavailable: 'Маршруты атрибуции состояния не открыты.',
        emptyTitle: 'Нет данных атрибуции состояния',
        empty: 'Нет данных атрибуции состояния для текущих фильтров.',
        successShort: 'успешно',
        failedShort: 'ошибок',
        avgLatency: 'средн. {{value}}',
        noError: 'Нет недавних ошибок',
        nextRetry: 'повтор {{time}}',
        providers: {
          title: 'Состояние провайдеров',
        },
        credentials: {
          title: 'Состояние учетных данных',
        },
        columns: {
          target: 'Цель',
          status: 'Статус',
          recent: 'Недавнее окно',
          latency: 'Задержка',
          lastError: 'Последняя ошибка',
        },
        status: {
          healthy: 'Норма',
          degraded: 'Снижение',
          unavailable: 'Недоступно',
          disabled: 'Отключено',
          unknown: 'Неизвестно',
        },
      },
      logs: {
        title: 'Журналы runtime',
        unavailableTitle: 'Журналы runtime недоступны',
        unavailable: 'Маршрут журналов runtime не открыт.',
        fileLoggingDisabledTitle: 'Файловое логирование отключено',
        fileLoggingDisabled: 'Нет файлов журналов runtime для чтения или очистки.',
        emptyTitle: 'Нет журналов runtime',
        empty: 'В текущем диапазоне нет строк журналов runtime.',
        filteredEmptyTitle: 'Нет подходящих журналов runtime',
        filteredEmpty: 'Нет журналов runtime для текущих фильтров.',
        emptyPageTitle: 'На странице нет журналов',
        emptyPage: 'Вернитесь назад или синхронизируйте данные.',
        latest: 'Последняя запись: {{time}}',
        latestUnavailable: 'Время записи недоступно',
        searchUnsupported:
          'Этот backend не поддерживает поиск по содержимому журналов, поэтому фильтр поиска не был применён. Обновите CLIProxyAPIHome и повторите попытку.',
        columns: {
          time: 'Время',
          level: 'Уровень',
          request: 'Request ID',
          homeIp: 'Home-узел',
          clientIp: 'Client IP',
          summary: 'Сводка',
          actions: 'Действия',
        },
        filters: {
          level: 'Уровень журнала',
          searchBy: 'Искать по',
          searchPlaceholder: 'Введите {{field}}',
          dateRange: 'Период',
          dateRangePlaceholder: 'Выберите период',
          dateRangeSeparator: '-',
          clearDateRange: 'Очистить',
          after: 'Начало',
          before: 'Окончание',
          clear: 'Сбросить фильтры',
          searchFields: {
            requestId: 'Request ID',
            homeIp: 'Home IP',
            clientIp: 'Client IP',
            search: 'Содержимое',
          },
          levels: {
            all: 'Все уровни',
            trace: 'Trace',
            debug: 'Debug',
            info: 'Info',
            warn: 'Warn',
            error: 'Error',
          },
        },
        pagination: {
          range: '{{start}}-{{end}} из {{total}}',
          pageSize: 'Строк на странице',
          first: 'В начало',
          previous: 'Назад',
          next: 'Вперед',
          pageIndicator: 'Стр. {{page}} из {{pages}}',
          jumpInput: 'Номер страницы',
          jump: 'Перейти',
        },
        detail: {
          title: 'Детали журнала',
          createdAt: 'Создано',
          content: 'Содержимое журнала',
          requestLogUnavailable: 'Для этой записи нет доступного журнала запроса.',
        },
      },
      errorLogs: {
        title: 'Файлы журналов ошибок',
        description:
          'Показывает только файлы error-*.log, созданные при выключенном request logging.',
        unavailableTitle: 'Файлы журналов ошибок недоступны',
        unavailable: 'Маршрут файлов журналов ошибок не открыт.',
        emptyTitle: 'Нет файлов журналов ошибок',
        empty: 'В текущем диапазоне нет файлов журналов ошибок.',
        searchPlaceholder: 'Искать имя файла журнала, нажмите Enter',
        columns: {
          name: 'Журнал',
          modified: 'Обновлено',
          size: 'Размер',
          actions: 'Действия',
        },
      },
      status: {
        success: 'Успешно',
        failed: 'Ошибка',
        unknownRequest: '--',
        localHome: 'Локальный Home',
      },
      confirm: {
        clearLogsTitle: 'Очистить журналы runtime?',
        clearLogs:
          'Очистить журналы runtime? Это удалит ротированные файлы и обрежет активный журнал.',
      },
      toast: {
        logsCleared: 'Журналы очищены.',
        fileLoggingDisabled:
          'Файловое логирование отключено, поэтому журналы runtime нельзя очистить.',
        logDownloaded: 'Журнал скачан.',
        requestLogDownloaded: 'Журнал запроса скачан: {{fileName}}',
        exportDownloaded: 'Экспорт использования скачан.',
      },
    },
    systemNodesPage: {
      disconnected: {
        title: 'Подключите management runtime',
        description:
          'Данные runtime и диагностики загружаются из Management API. Подключите runtime, чтобы смотреть версии, сводку конфигурации, узлы и диагностические инструменты.',
        action: 'Подключить runtime',
      },
      error: {
        title: 'Не удалось загрузить runtime и диагностику',
        description:
          'Проверьте management endpoint, management key и маршруты системной диагностики.',
        retry: 'Повторить',
      },
      header: {
        runtime: 'Среда выполнения: {{mode}}',
        probedAt: 'Возможности проверены: {{time}}',
        updatedAt: 'Последняя синхронизация: {{time}}',
      },
      actions: {
        refresh: 'Синхронизировать',
        syncing: 'Синхронизация',
        openDiagnostics: 'Диагностика',
      },
      verdict: {
        ready: {
          title: 'Системная информация синхронизирована',
          badge: 'Норма',
          description:
            'Версия, конфигурация и состояние подключений узлов синхронизированы для оценки текущей среды выполнения.',
        },
        limited: {
          title: 'Системная информация синхронизирована',
          badge: 'Узлы недоступны',
          description:
            'Эта среда выполнения не предоставляет маршрут запроса узлов. Используйте версию и сводку конфигурации как основные сигналы.',
        },
        degraded: {
          title: 'Системная информация синхронизирована частично',
          badge: 'Частичный сбой',
          description:
            'Страница продолжит показывать загруженную информацию. Исправьте сбои перед полной оценкой.',
        },
        unavailable: {
          title: 'Системная информация недоступна',
          badge: 'Недоступно',
          description:
            'Ключевые диагностические маршруты не вернули пригодные данные. Проверьте Management API, management key и диагностические возможности среды выполнения.',
        },
        facts: {
          version: 'Информация о версии: {{status}}',
          nodes: 'Записи узлов: {{count}}',
          nodesCluster: 'Записи узлов: CPA {{count}} / Home {{homeCount}}',
          nodesUnsupported: 'Маршрут узлов: недоступен',
          issues: 'Ошибки загрузки: {{count}}',
          noIssues: 'Нет ошибок загрузки',
        },
      },
      config: {
        empty: 'Сводки конфигурации пока нет.',
        title: 'Сигналы конфигурации среды выполнения',
        description: 'Сигналы только для чтения: диагностические логи и стратегия маршрутизации.',
        groups: {
          diagnostics: 'Диагностические логи',
          runtime: 'Маршрутизация среды выполнения',
        },
        fields: {
          debug: 'Режим отладки',
          requestLog: 'Журналы запросов',
          usageStatistics: 'Статистика использования',
          loggingToFile: 'Запись в файл',
          proxyConfigured: 'Адрес прокси',
          routingStrategy: 'Стратегия маршрутизации',
        },
      },
      status: {
        enabled: 'Включено',
        disabled: 'Отключено',
        partial: 'Частичные данные',
        notAvailable: 'Н/Д',
        unknown: 'Неизвестно',
        available: 'Доступно',
      },
      healthStates: {
        healthy: 'Здоров',
        stale: 'Устарел',
        unknown: 'Неизвестно',
      },
      homeRoles: {
        master: 'Master',
        follower: 'Follower',
        unknown: 'Неизвестная роль',
      },
      topologySources: {
        topology: 'Топология кластера',
        nodes: 'Частичная топология',
        unsupported: 'Недоступно',
      },
      nodes: {
        title: 'Топология Home / CPA',
        addNode: 'Добавить узел',
        unavailable: 'Текущий runtime {{runtime}} не предоставляет маршрут запроса узлов.',
        emptySupported: 'Маршрут узлов доступен, но записей подключений пока нет.',
        homeRecordsStatus: 'Home: {{count}}',
        cpaRecordsStatus: 'CPA: {{count}}',
        noCpaInHome: 'У этого Home пока нет записей подключений CPA.',
        unknownHome: 'Неизвестный Home',
        unknownHomeDescription: 'Эти CPA пока нельзя сопоставить с Home.',
        healthyRatio: 'Здоровы: {{healthy}} / {{total}}',
        fields: {
          homeEndpoint: 'Адрес Home',
          homeRole: 'Роль Home',
          cpaIp: 'IP CPA-узла',
          nodeId: 'ID CPA-узла',
          connectedTime: 'Время подключения',
          connectedSince: 'Подключен с',
          lastSeen: 'Последний сигнал',
          clientCount: 'Клиенты',
          cpaCount: 'CPA-узлы',
          nodeName: 'Имя узла CPA',
        },
        rename: {
          ariaLabel: 'Переименовать узел CPA {{name}}',
          setAriaLabel: 'Задать имя для узла CPA {{name}}',
          title: 'Переименовать узел CPA',
          description:
            'Задайте узлу CPA понятное имя. Имена используются только как метки в консоли и не обязаны быть уникальными.',
          label: 'Имя узла',
          placeholder: 'например, us-east-gateway',
          hint: 'До {{max}} символов. Оставьте пустым, чтобы очистить имя.',
          tooLong: 'Используйте не более {{max}} символов.',
          invalidChars: 'Удалите управляющие символы из имени.',
          notFound: 'Этот узел CPA больше не подключён.',
          save: 'Сохранить имя',
        },
        pluginStates: {
          not_required: 'Не требуется',
          missing_report: 'Нет отчета',
          reported_partial: 'Частичный отчет',
          reported_failed: 'Отчет: ошибка',
          reported_ok: 'Отчет OK',
          unknown: 'Отчет: неизвестно',
        },
        enrollment: {
          title: 'Токен подключения узла',
          description:
            'Настройте учётные данные на узле, который нужно подключить. Сохраните их: после закрытия панели их нужно создавать заново.',
          nameStepDescription:
            'Задайте узлу имя, чтобы его было легко узнать позже, затем создайте учётные данные.',
          nameHint: 'Необязательно. До {{max}} символов. Узел можно переименовать позже.',
          generate: 'Создать учётные данные',
          clientId: 'ID клиента',
          jwtLabel: 'Учётные данные',
          copyJwt: 'Копировать учётные данные',
          copied: 'Скопировано',
        },
      },
      issues: {
        title: 'Часть диагностических данных не загрузилась',
      },
      issueScopes: {
        latestVersion: 'Последняя версия',
        config: 'Сводка конфигурации',
        nodes: 'Подключения узлов',
        topology: 'Топология кластера',
        apiCall: 'Диагностический запрос',
      },
      apiCall: {
        title: 'Диагностический запрос Management API',
        description:
          'Отправляет один серверный запрос для диагностики подключения, учетных данных или вышестоящего API.',
        riskTitle: 'Диагностическое действие с повышенными правами',
        warning:
          'Инструмент отправляет один серверный запрос. Используйте его только для диагностики подключения, учетных данных или вышестоящего API. Не отправляйте чувствительные данные рабочей среды.',
        method: 'Метод',
        url: 'Целевой URL',
        urlPlaceholder: 'https://api.example.com/v1/ping',
        authIndex: 'Индекс учетных данных',
        authIndexPlaceholder:
          'Необязательно, пустое значение использует учетные данные по умолчанию',
        headers: 'Заголовки JSON',
        body: 'Тело запроса',
        bodyPlaceholder: 'Необязательно, тело отправляется как введено',
        validation: {
          urlRequired: 'Введите целевой URL.',
          headersJsonInvalid: 'Заголовки должны быть валидным JSON.',
          headersObjectRequired: 'JSON заголовков должен быть объектом.',
        },
        run: 'Отправить диагностический запрос',
        responseStatus: 'Статус ответа: {{status}}',
      },
      summary: {
        version: 'Версия',
        latestVersion: 'Последняя: {{version}}',
        endpoint: 'Адрес',
        masterHome: 'Master: {{home}}',
        homes: 'Home',
        homesHealthy: 'Здоровы: {{healthy}} / {{total}}',
        homesInferred: 'Выведено: {{count}}',
        homesUnavailable: 'Списка Home пока нет',
        cpas: 'CPA',
        cpasHealthy: 'Здоровы: {{healthy}} / {{total}}',
        attention: 'Требует внимания',
        attentionDetail: 'Проверьте топологию',
        attentionClear: 'Нет замечаний',
        nodesEmpty: 'Маршрут узлов доступен, записей подключений пока нет',
        nodesConnected: 'Возвращено узлов: {{count}}',
        nodesClusterConnected: 'CPA: {{cpaCount}}, Home: {{homeCount}}',
        topologyConnected: 'CPA: {{cpaCount}}, Home: {{homeCount}}',
        nodesUnavailable: 'Эта среда выполнения не предоставляет запросы узлов',
        config: 'Конфиг',
        configAvailable: 'Сводка загружена',
        configUnavailable: 'Сводка недоступна',
      },
      toast: {
        apiCallComplete: 'Диагностический запрос завершен.',
        nodeClientCreated: 'Клиент узла создан.',
        nodeJwtCopied: 'Учётные данные скопированы в буфер обмена.',
        nodeRenamed: 'Имя узла обновлено.',
        nodeNameCleared: 'Имя узла очищено.',
      },
    },
    pluginPage: {
      disconnected: {
        title: 'Подключите Management API runtime',
        description:
          'Данные магазина плагинов и отчеты узлов приходят из Management API. Подключите runtime перед установкой, обновлением или удалением плагинов.',
        action: 'Подключить runtime',
      },
      unsupported: {
        title: 'Магазин плагинов недоступен',
        description: 'Этот backend не предоставляет маршруты магазина плагинов для этой страницы.',
      },
      error: {
        title: 'Не удалось загрузить плагины',
        description:
          'Проверьте Management API endpoint, management key и доступ к registry магазина плагинов.',
      },
      header: {
        updatedAt: 'Последняя синхронизация: {{time}}',
        nodes: 'Отчеты узлов: {{status}}',
      },
      actions: {
        refresh: 'Синхронизировать',
        syncing: 'Синхронизация',
        clearFilters: 'Сбросить фильтры',
        details: 'Детали',
        configure: 'Настроить плагин',
        install: 'Установить',
        update: 'Обновить',
        uninstall: 'Удалить',
        manageAuth: 'Аутентификация',
      },
      config: {
        loading: 'Загрузка конфигурации плагина',
        useDefault: 'Использовать значение плагина по умолчанию',
        save: 'Сохранить изменения',
        title: 'Настройка {{name}}',
        enabledLabel: 'Включить плагин',
        enabledDescription: 'Управляет тем, активен ли плагин во время выполнения.',
        priorityLabel: 'Приоритет (priority)',
        priorityDescription: 'Целое число, определяющее порядок выполнения между плагинами.',
        loadInHomeLabel: 'Загружать в процессе Home (load-in-home)',
        loadInHomeDescription: 'Разрешает загрузку этого плагина внутри процесса управления Home.',
        declaredFieldsTitle: 'Объявленные параметры плагина',
        customParamsTitle: 'Пользовательские параметры',
        customParamsDescription:
          'Дополнительные параметры плагина. Значения поддерживают JSON; заключайте строки вроде "123" в кавычки, чтобы сохранить тип.',
        addParam: 'Добавить параметр',
        removeParam: 'Удалить параметр',
        paramValuePlaceholder: 'Значение (JSON или текст)',
        saved: 'Конфигурация {{name}} сохранена',
        validation: {
          duplicateKey: 'Параметр {{name}} уже задан.',
          priorityInvalid: 'Приоритет должен быть целым числом.',
          paramInvalid: 'Некорректное значение параметра {{name}}.',
          keyRequired: 'Укажите ключ параметра, если задано значение.',
          reservedKey: '{{name}} — зарезервированное поле; используйте переключатели выше.',
        },
      },
      auth: {
        title: 'Аутентификация магазина',
        description:
          'Управляйте зашифрованными учетными данными только для записи, которые используются для запросов registry, metadata и артефактов.',
        orderHint:
          'Правила проверяются в порядке создания; применяется первое включенное совпавшее правило. Адрес должен использовать HTTPS.',
        secret: {
          showValue: 'Показать значение учетных данных',
          hideValue: 'Скрыть значение учетных данных',
        },
        form: {
          createTitle: 'Добавить правило аутентификации',
          editTitle: 'Изменить правило аутентификации',
          writeOnlyHint:
            'Значения учетных данных доступны только для записи и шифруются Home. Браузер никогда не получает их открытый текст.',
          matchHint:
            'Используйте абсолютный префикс HTTPS без имени пользователя, пароля, параметров запроса и фрагмента.',
          applyToHint: 'Не выбирайте варианты, чтобы применять правило ко всем типам запросов.',
          credentialsRetainedHint:
            'Учетные данные уже настроены. Оставьте секретные поля пустыми, чтобы сохранить текущие значения.',
        },
        fields: {
          name: 'Название правила',
          match: 'Префикс URL',
          authType: 'Тип аутентификации',
          enabled: 'Правило включено',
          applyTo: 'Применять к',
          token: 'Токен',
          username: 'Имя пользователя',
          password: 'Пароль',
          headerName: 'Имя заголовка',
          headerValue: 'Значение заголовка',
        },
        placeholders: {
          name: 'Приватные артефакты релиза',
          match: 'https://downloads.example/private/',
          secretRetain: 'Оставьте пустым, чтобы сохранить значение',
          token: 'Введите токен',
          username: 'Введите имя пользователя',
          password: 'Введите пароль',
          headerName: 'X-Plugin-Token',
          headerValue: 'Введите значение заголовка',
        },
        types: {
          none: 'Без аутентификации',
          bearer: 'Bearer',
          basic: 'Basic',
          header: 'Пользовательский заголовок',
          'github-token': 'Токен GitHub',
        },
        scopes: {
          registry: 'Registry',
          metadata: 'Metadata',
          artifact: 'Артефакт',
          all: 'Все типы запросов',
        },
        validation: {
          required: 'Это поле обязательно.',
          httpsRequired:
            'Введите абсолютный префикс HTTPS без учетных данных, параметров запроса и фрагмента.',
          invalidHeaderName: 'Введите корректное имя HTTP-заголовка без пробелов и разделителей.',
          credentialsRequired: 'Введите учетные данные для выбранного типа аутентификации.',
        },
        unsupported: {
          title: 'Аутентификация магазина не поддерживается',
          description: 'Подключенный backend не предоставляет маршруты /plugin-store-auth.',
        },
        error: {
          title: 'Не удалось загрузить правила аутентификации',
          description: 'Проверьте подключение к Management API и повторите попытку.',
        },
        list: {
          title: 'Правила аутентификации',
          count: 'Правил: {{count}}',
          order: 'Приоритет {{order}}',
        },
        actions: {
          add: 'Добавить правило',
          create: 'Создать правило',
          edit: 'Изменить',
          delete: 'Удалить',
          save: 'Сохранить изменения',
          back: 'Вернуться к правилам',
        },
        empty: {
          title: 'Правил аутентификации нет',
          description:
            'Добавьте правило, если приватный registry, endpoint metadata релиза или URL артефакта требует учетные данные.',
        },
        status: {
          enabled: 'Включено',
          disabled: 'Отключено',
          notRequired: 'Учетные данные не нужны',
          configured: 'Учетные данные настроены',
          missing: 'Учетные данные отсутствуют',
        },
        toast: {
          created: 'Правило {{name}} создано.',
          updated: 'Правило {{name}} обновлено.',
          deleted: 'Правило {{name}} удалено.',
        },
        delete: {
          title: 'Удалить правило аутентификации?',
          description:
            'Удаление {{name}} удаляет эти учетные данные из общей базы и создает событие синхронизации кластера.',
        },
      },
      verdict: {
        ready: {
          title: 'Магазин плагинов готов',
          badge: 'Готово',
          description: 'Данные registry загружены, видимых проблем с отчетами узлов нет.',
        },
        unsupported: {
          title: 'Магазин плагинов не поддерживается',
          badge: 'Не поддерживается',
          description:
            'Подключенный backend не предоставляет маршруты управления магазином плагинов.',
        },
        storeError: {
          title: 'Не удалось загрузить магазин плагинов',
          badge: 'Сбой',
          description:
            'Запрос магазина плагинов завершился ошибкой. Исправьте ее перед установкой.',
        },
        sourceDegraded: {
          title: 'Магазин плагинов загружен частично',
          badge: 'Ошибка источника',
          description:
            'Один или несколько registry sources не загрузились, но доступные источники можно просматривать.',
        },
        globalDisabled: {
          title: 'Плагины установлены, но глобально отключены',
          badge: 'Отключено',
          description:
            'Магазин доступен, но plugins.enabled равен false. Установленные плагины не будут effective до включения в конфигурации runtime.',
        },
        rolloutFailed: {
          title: 'Отчеты узлов требуют внимания',
          badge: 'Ошибка отчета',
          description:
            'Как минимум один узел сообщил сбой задачи плагина. Проверьте отчеты узлов перед новыми изменениями.',
        },
        rolloutPending: {
          title: 'Ожидаются отчеты узлов',
          badge: 'Ожидание отчета',
          description:
            'Runtime ожидает отчеты плагинов, но у одного или нескольких узлов отчет отсутствует или частичный.',
        },
        updatesAvailable: {
          title: 'Доступны обновления плагинов',
          badge: 'Обновления',
          description:
            'Установленные плагины загружены, и как минимум одна registry-запись имеет новую версию.',
        },
      },
      summary: {
        global: 'Глобальное состояние',
        pluginsDir: 'Каталог артефактов: {{dir}}',
        available: 'Доступные плагины',
        sources: 'Registry sources: {{count}}',
        installed: 'Установлено',
        effectiveHint: 'Записи с закрепленным store manifest',
        updates: 'Обновления',
        updatesHint: 'Установленные плагины с новой registry-версией',
        authRequired: 'Подсказки аутентификации',
        authHint: 'Плагины, в metadata которых указана возможная необходимость учетных данных',
        rollout: 'Отчеты узлов',
        rolloutHint:
          'Последние отчеты CPA-узлов по задачам установки, загрузки или удаления плагинов',
      },
      sourceErrors: {
        title: 'Некоторые registry sources плагинов не загрузились',
      },
      nodeReports: {
        partial: 'Магазин плагинов загружен, но отчеты узлов прочитать не удалось: {{message}}',
      },
      table: {
        title: 'Магазин плагинов',
        description: 'Готовность кластера учитывает доступные отчеты узлов.',
      },
      filters: {
        search: 'Поиск плагинов',
        status: 'Фильтр статуса',
        source: 'Фильтр источника',
        all: 'Все',
        installed: 'Установлено',
        notInstalled: 'Не установлено',
        updates: 'Обновления',
        authRequired: 'Может требовать вход',
        allSources: 'Все источники',
      },
      columns: {
        plugin: 'Плагин',
        source: 'Источник',
        version: 'Версия',
        state: 'Состояние',
        auth: 'Auth',
        rollout: 'Отчеты узлов',
        actions: 'Действия',
      },
      empty: {
        title: 'Нет записей плагинов',
        description: 'Подключенный backend не вернул registry entries.',
        noMatchesTitle: 'Нет подходящих плагинов',
        noMatchesDescription: 'Измените поиск, фильтр статуса или фильтр источника.',
      },
      badges: {
        installed: 'Установлен',
        notInstalled: 'Не установлен',
        configured: 'Настроен',
        notConfigured: 'Не настроен',
        registered: 'Зарегистрирован',
        notRegistered: 'Не зарегистрирован',
        effective: 'Effective',
        inactive: 'Неактивен',
        authMayBeRequired: 'Может требовать вход',
        authNotRequired: 'Без auth',
        globalEnabled: 'Плагины включены глобально',
        globalDisabled: 'Плагины отключены глобально',
        reportRequired: 'Нужны отчеты',
        update: 'Обновление',
      },
      status: {
        unknown: 'Неизвестно',
        notAvailable: 'Н/Д',
        available: 'Доступно',
        enabled: 'Включено',
        disabled: 'Отключено',
        required: 'Требуется',
        notRequired: 'Не требуется',
      },
      rollout: {
        reported: 'Отчет получен',
        pending: 'Ожидается отчет',
        failed: 'Ошибка выполнения',
        noReports: 'Нет отчета',
        notInstalled: 'Не установлен',
      },
      operationNotice: {
        title: 'Недавнее изменение плагина: {{name}}',
        installSynced:
          'Состояние магазина обновлено после установки/обновления. Проверьте отчеты узлов, прежде чем считать плагин полностью готовым.',
        installPending:
          'Установка/обновление изменило состояние магазина, но отчеты узлов еще ожидаются или неполные.',
        deleteSynced:
          'Состояние магазина обновлено после удаления. Существующие отчеты узлов могут сохраняться до нового отчета.',
        deletePending: 'Удаление создало delete work, но отчеты узлов еще не полностью сошлись.',
      },
      fields: {
        pluginId: 'Plugin ID',
        source: 'Источник',
        author: 'Автор',
        repository: 'Репозиторий',
        homepage: 'Homepage',
        license: 'Лицензия',
        installType: 'Тип установки',
        availableVersion: 'Доступная версия',
        installedVersion: 'Установленная версия',
        platforms: 'Платформы',
      },
      detail: {
        identity: 'Идентичность',
        state: 'Runtime state',
        version: 'Версия и совместимость',
        rollout: 'Детали отчетов узлов',
        reportMeta: 'Фаза: {{phase}} · Обновлено: {{time}} · Состояние плагина: {{status}}',
        reportServingHome: 'Serving Home: {{home}}',
        noReports: 'Сейчас нет отчетов узлов, которые ссылаются на этот плагин.',
      },
      version: {
        updateAvailable: '{{from}} -> {{to}}',
      },
      installDialog: {
        installTitle: 'Установить {{name}}?',
        updateTitle: 'Обновить {{name}}?',
        description:
          'Установка записывает закрепленный store manifest в конфигурацию runtime. Узлы применяют изменение и асинхронно сообщают состояние плагина.',
        sourceLabel: 'Registry source',
        sourceHint:
          'Этот plugin ID есть в нескольких registry sources. Выберите источник для установки.',
        sourceRequiredError:
          'Backend требует registry source для этого plugin ID. Выберите источник и повторите попытку.',
        versionLabel: 'Версия',
        latest: 'Последняя доступная версия',
        versionHint:
          'Оставьте пустым для registry default или укажите версию/tag, принимаемый backend.',
        thirdPartyTitle: 'Проверка риска стороннего плагина',
        thirdPartyDescription:
          'Этот плагин не из официального репозитория router-for-me. Код плагина может выполняться внутри Home или CPA nodes. Проверьте источник перед установкой.',
        confirmLabel: 'Введите {{token}} для подтверждения',
        reportHint:
          'Для этого плагина еще нет отчета узла. После изменения дождитесь статуса отчета узла перед тем, как считать его ready.',
      },
      uninstallDialog: {
        title: 'Удалить плагин?',
        description:
          'Удаление {{name}} ({{id}}) удалит store manifest и создаст delete tasks для всех CPA nodes.',
        warning:
          'Это операция на уровне кластера. Существующие отчеты узлов могут сохраняться до нового отчета или очистки.',
      },
      toast: {
        installStarted: 'Установка {{name}} начата.',
        updateStarted: 'Обновление {{name}} начато.',
        uninstallStarted: 'Удаление {{name}} начато.',
        restartRequired:
          'Для применения плагина может потребоваться restart или повторное применение конфигурации.',
        globalDisabled:
          'Плагины глобально отключены, поэтому установленный плагин пока не активен.',
        reportPending: 'Конфигурация плагина изменилась, но статус отчета узла еще ожидается.',
        deletePending: 'Delete task создана, но отчеты узлов еще не полностью сошлись.',
      },
    },
  },
}
