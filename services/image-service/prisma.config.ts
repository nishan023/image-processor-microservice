import { defineConfig } from '@prisma/config';
import * as dotenv from 'dotenv';

// Load .env file so DATABASE_URL is available for prisma migrate
dotenv.config();

export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL!,
  },
});
