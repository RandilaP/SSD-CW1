const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');

const routes = require('./routes');
const { usageLogger } = require('./middleware/usageLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { mountSwagger } = require('./docs/swagger');

const app = express();

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(
  cors({
    origin: env.corsOrigin === '*' ? true : env.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-token']
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 80
  })
);

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500
  })
);

app.use(usageLogger);
mountSwagger(app);
app.use('/api', routes);

const viewRoutes = require('./routes/viewRoutes');
app.use('/', viewRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
