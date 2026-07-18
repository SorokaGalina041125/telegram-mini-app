require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const TOKEN = process.env.TOKEN;
const WEBAPP_URL = 'https://твоя-ссылка-vercel.app';

const bot = new TelegramBot(TOKEN, { polling: true });

// Команда /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  
  bot.sendMessage(chatId, '👋 Добро пожаловать в TestAutoSnab Bot!', {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '🚀 Открыть приложение',
            web_app: { url: WEBAPP_URL }
          }
        ],
        [
          {
            text: '📋 Как добавить в меню вложений',
            callback_data: 'add_to_attachment'
          }
        ]
      ]
    }
  });
});

// Обработка нажатий на кнопки
bot.on('callback_query', (query) => {
  const chatId = query.message.chat.id;
  
  if (query.data === 'add_to_attachment') {
    bot.sendMessage(chatId, 
      'Чтобы добавить бота в меню вложений:\n' +
      '1. Откройте любой чат\n' +
      '2. Нажмите на скрепку 📎\n' +
      '3. Найдите @TestAutoSnab_bot в списке\n' +
      '4. Нажмите на него\n\n' +
      'После этого бот появится в меню вложений!'
    );
  }
  
  bot.answerCallbackQuery(query.id);
});

console.log('Бот запущен!');