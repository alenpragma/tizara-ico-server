import { Server } from 'http';
import app from './app';
import config from './config';

async function flutter() {
  const server: Server = app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });

  const exitHandler = () => {
    if (server) {
      server.close(() => {
        console.log('Server closed');
        process.exit(0); // Exit with code 0 for successful exit
      });
    } else {
      process.exit(0); // Exit with code 0 even if server is not defined
    }
  };

  const unexpectedErrorHandler = (error: Error) => {
    console.error(error);
    exitHandler();
  };

  process.on('unhandledRejection', unexpectedErrorHandler);

  // Handle SIGINT (Ctrl+C) to gracefully shut down the server during development
  process.on('SIGINT', () => {
    console.log('SIGINT received');
    exitHandler();
  });

  process.on('SIGTERM', () => {
    console.log('SIGTERM received');
    exitHandler();
  });
}

flutter();
