import 'dotenv/config';

if (!process.env.DATABASE_URL) {
  for (const name of ['DB_USER', 'DB_PASSWORD', 'DB_NAME']) {
    if (!process.env[name]) {
      console.error(`Manca ${name} (o DATABASE_URL) nel file .env (copia .env.example in .env)`);
      process.exit(1);
    }
  }
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET mancante o troppo corta (minimo 32 caratteri) nel file .env');
  process.exit(1);
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  db: process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5433,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
      },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigins: (process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean),
};
