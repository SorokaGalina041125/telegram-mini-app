import { useState } from 'react';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
  allows_write_to_pm?: boolean;
  added_to_attachment_menu?: boolean;
}

interface UserData {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
  allows_write_to_pm?: boolean;
  added_to_attachment_menu?: boolean;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        initData: string;
        initDataUnsafe: {
          user?: TelegramUser;
        };
        ready: () => void;
        expand: () => void;
        close: () => void;
      };
    };
  }
}

function generateSessionId(): string {
  return `session_${Date.now()}`;
}

function App() {
  const [userData, setUserData] = useState<UserData | null>(() => {
    const savedUser = localStorage.getItem('tg_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [sessionData, setSessionData] = useState<string | null>(() => {
    const savedSession = localStorage.getItem('app_session');
    if (savedSession) return savedSession;
    const newSession = generateSessionId();
    localStorage.setItem('app_session', newSession);
    return newSession;
  });

  const [isTelegram] = useState(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return false;
    tg.ready();
    tg.expand();

    const initData = tg.initDataUnsafe;
    if (initData.user) {
      const user = initData.user;
      const userInfo: UserData = {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        language_code: user.language_code,
        is_premium: user.is_premium,
        photo_url: user.photo_url,
        allows_write_to_pm: user.allows_write_to_pm,
        added_to_attachment_menu: user.added_to_attachment_menu,
      };
      localStorage.setItem('tg_user', JSON.stringify(userInfo));
    }
    return true;
  });

  const handleSwitchWindow = () => {
    const currentState = {
      timestamp: Date.now(),
      user: userData,
      session: sessionData,
    };
    localStorage.setItem('app_state', JSON.stringify(currentState));
    alert('Сессия сохранена! Можете переключаться между окнами.');
  };

  const handleClearSession = () => {
    localStorage.removeItem('app_session');
    localStorage.removeItem('app_state');
    localStorage.removeItem('tg_user');
    setSessionData(null);
    setUserData(null);
    alert('Сессия очищена');
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🤖 TestAutoSnab Bot</h1>
          {!isTelegram && (
          <p className="warning">⚠️ Открыто вне Telegram. Данные пользователя недоступны.</p>
        )}
      </header>

      <main className="main">
        <section className="card">
          <h2>👤 Данные пользователя</h2>
          {userData ? (
            <div className="user-info">
              {userData.photo_url && (
                <img
                  src={userData.photo_url}
                  alt="Avatar"
                  className="avatar"
                />
              )}
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">ID:</span>
                  <span className="value">{userData.id}</span>
                </div>
                <div className="info-item">
                  <span className="label">Имя:</span>
                  <span className="value">{userData.first_name} {userData.last_name || ''}</span>
                </div>
                {userData.username && (
                  <div className="info-item">
                    <span className="label">Username:</span>
                    <span className="value">@{userData.username}</span>
                  </div>
                )}
                {userData.language_code && (
                  <div className="info-item">
                    <span className="label">Язык:</span>
                    <span className="value">{userData.language_code}</span>
                  </div>
                )}
              </div>

              <div className="flags">
                <h3>Состояние:</h3>
                <div className="flag-list">
                  <div className={`flag ${userData.is_premium ? 'active' : ''}`}>
                    {userData.is_premium ? '✅' : '❌'} Premium
                  </div>
                  <div className={`flag ${userData.allows_write_to_pm ? 'active' : ''}`}>
                    {userData.allows_write_to_pm ? '✅' : '❌'} Разрешение на сообщения
                  </div>
                  <div className={`flag ${userData.added_to_attachment_menu ? 'active' : ''}`}>
                    {userData.added_to_attachment_menu ? '✅' : '❌'} В меню вложений
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <p className="warning">⚠️ Данные пользователя недоступны</p>
              <p style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>
                Откройте приложение через Telegram бота @TestAutoSnab_bot
              </p>
            </div>
          )}
        </section>

        <section className="card">
          <h2>💾 Сессия</h2>
          <div className="session-info">
            <p><strong>ID сессии:</strong> {sessionData || 'Не создана'}</p>
            <p><strong>Статус:</strong> {sessionData ? '✅ Активна' : '❌ Не активна'}</p>
            <p className="hint">
              Сессия сохраняется при переключении между окнами.
              Данные хранятся в localStorage.
            </p>
          </div>
          <div className="actions">
            <button onClick={handleSwitchWindow} className="btn btn-primary">
              📱 Сохранить сессию
            </button>
            <button onClick={handleClearSession} className="btn btn-danger">
              🗑 Очистить сессию
            </button>
          </div>
        </section>

        <section className="card">
          <h2>📋 Возможности</h2>
          <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
            <li>✅ Сохранение сессии между окнами</li>
            <li>✅ Получение данных пользователя Telegram</li>
            <li>✅ Добавление в меню вложений</li>
            <li>✅ Отправка сообщений пользователю</li>
            <li>✅ Интеграция с HoReCa сервисом</li>
          </ul>
        </section>
      </main>
    </div>
  );
}

export default App;