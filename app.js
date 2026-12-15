const path = require('path');

const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

const errorController = require('./controllers/error');
const User = require('./models/user');

const uri = process.env.MONGODB_URI;
const PORT = process.env.PORT || 3005;

if (!uri) {
  console.error('MONGODB_URI не задан. Запуск: node --env-file=.env app.js');
  process.exit(1);
}

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');

const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// app.use((req, res, next) => {
//   User.findById('5baa2528563f16379fc8a610')
//     .then(user => {
//       req.user = new User(user.name, user.email, user.cart, user._id);
//       next();
//     })
//     .catch(err => console.log(err));
// });

app.use('/admin', adminRoutes);
app.use(shopRoutes);

app.use(errorController.get404);

async function start() {
  await mongoose.connect(uri,  { dbName: 'shop-mongoose' });
  console.log('MongoDB подключена');

  let user = await User.findOne();
  if (!user) {
    user = await User.create({
      name: 'Natalia',
      email: 'ns@zav.me',
      cart: {
        items: []
      }
    });
    console.log('Создан пользователь:', user.email);
  }

  const server = app.listen(PORT, () =>
    console.log(`Сервер: http://localhost:${PORT}`)
  );

  mongoose.connection.on('error', err => console.error('Ошибка MongoDB:', err));
  mongoose.connection.on('disconnected', () => console.warn('MongoDB отключена'));

  for (const sig of ['SIGINT', 'SIGTERM']) {
    process.on(sig, async () => {
      console.log(`\n${sig} — останавливаемся`);
      server.close();
      await mongoose.connection.close();
      process.exit(0);
    });
  }
}

start().catch(err => {
  console.error('Не удалось запустить приложение:', err.message);
  process.exit(1);
});
