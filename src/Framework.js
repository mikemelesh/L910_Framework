const http = require('http');
const { EventEmitter } = require('events');
const url = require('url');

class Framework extends EventEmitter {
  constructor() {
    super();
    this.routes = {
      GET: [],
      POST: [],
      PUT: [],
      PATCH: [],
      DELETE: []
    };
    this.middlewares = [];
  }

  // Регистрация middleware
  use(middleware) {
    this.middlewares.push(middleware);
    return this;
  }

  // HTTP методы
  get(path, handler) {
    this.routes.GET.push({ path, handler });
    return this;
  }

  post(path, handler) {
    this.routes.POST.push({ path, handler });
    return this;
  }

  put(path, handler) {
    this.routes.PUT.push({ path, handler });
    return this;
  }

  patch(path, handler) {
    this.routes.PATCH.push({ path, handler });
    return this;
  }

  delete(path, handler) {
    this.routes.DELETE.push({ path, handler });
    return this;
  }

  // Парсинг параметров из URL
  parseParams(routePath, actualPath) {
    const routeParts = routePath.split('/').filter(Boolean);
    const actualParts = actualPath.split('/').filter(Boolean);

    if (routeParts.length !== actualParts.length) {
      return null;
    }

    const params = {};
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(':')) {
        const paramName = routeParts[i].slice(1);
        params[paramName] = actualParts[i];
      } else if (routeParts[i] !== actualParts[i]) {
        return null;
      }
    }

    return params;
  }

  // Поиск подходящего маршрута
  findRoute(method, pathname) {
    const routes = this.routes[method] || [];
    
    for (const route of routes) {
      const params = this.parseParams(route.path, pathname);
      if (params !== null) {
        return { handler: route.handler, params };
      }
    }

    return null;
  }

  // Расширение объекта запроса
  enhanceRequest(req, params, query, body) {
    req.params = params || {};
    req.query = query || {};
    req.body = body || {};
    return req;
  }

  // Расширение объекта ответа
  enhanceResponse(res) {
    res.statusCode = 200;

    res.status = function(code) {
      this.statusCode = code;
      return this;
    };

    res.json = function(data) {
      this.setHeader('Content-Type', 'application/json');
      this.end(JSON.stringify(data));
      return this;
    };

    res.send = function(data) {
      if (typeof data === 'object') {
        return this.json(data);
      }
      this.setHeader('Content-Type', 'text/plain');
      this.end(String(data));
      return this;
    };

    return res;
  }

  // Обработка запроса через цепочку middleware
  async handleMiddlewares(req, res, middlewares, index = 0) {
    if (index >= middlewares.length) {
      return true;
    }

    return new Promise((resolve, reject) => {
      const next = (err) => {
        if (err) {
          reject(err);
        } else {
          this.handleMiddlewares(req, res, middlewares, index + 1)
            .then(resolve)
            .catch(reject);
        }
      };

      try {
        middlewares[index](req, res, next);
      } catch (err) {
        reject(err);
      }
    });
  }

  // Основной обработчик запросов
  async handleRequest(req, res) {
    try {
      const parsedUrl = url.parse(req.url, true);
      const pathname = parsedUrl.pathname;
      const query = parsedUrl.query;

      // Расширяем объект ответа
      this.enhanceResponse(res);

      // Сбор body для POST, PUT, PATCH
      let body = {};
      if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        body = await this.parseBody(req);
      }

      // Поиск маршрута
      const route = this.findRoute(req.method, pathname);

      if (!route) {
        res.status(404).json({ error: 'Route not found' });
        return;
      }

      // Расширяем объект запроса
      this.enhanceRequest(req, route.params, query, body);

      // Выполняем цепочку middleware
      await this.handleMiddlewares(req, res, this.middlewares);

      // Выполняем обработчик маршрута
      await route.handler(req, res);

    } catch (error) {
      this.handleError(error, req, res);
    }
  }

  // Парсинг тела запроса
  parseBody(req) {
    return new Promise((resolve, reject) => {
      let body = '';

      req.on('data', chunk => {
        body += chunk.toString();
      });

      req.on('end', () => {
        try {
          if (body) {
            resolve(JSON.parse(body));
          } else {
            resolve({});
          }
        } catch (err) {
          reject(new Error('Invalid JSON in request body'));
        }
      });

      req.on('error', reject);
    });
  }

  // Обработчик ошибок
  handleError(error, req, res) {
    console.error('Error:', error.message);
    
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }

  // Запуск сервера
  listen(port, callback) {
    const server = http.createServer((req, res) => {
      this.handleRequest(req, res);
    });

    server.listen(port, () => {
      if (callback) callback();
      this.emit('listening', port);
    });

    return server;
  }
}

module.exports = Framework;
