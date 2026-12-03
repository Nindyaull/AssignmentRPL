import { createApp } from './app.js';
import { InMemoryPengajuanRepository } from './repository.js';
import { PengajuanBeasiswaService } from './service.js';

const port = Number(process.env.PORT ?? 3000);
const service = new PengajuanBeasiswaService(new InMemoryPengajuanRepository());

createApp(service).listen(port, () => {
  console.log(JSON.stringify({ level: 'info', msg: `Server berjalan di http://localhost:${port}` }));
});
