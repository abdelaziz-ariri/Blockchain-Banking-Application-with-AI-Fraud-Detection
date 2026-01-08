const http = require('http');
const net = require('net');

console.log('🔍 Vérification de l\'état des services...\n');

const services = [
  { name: 'Frontend/API Gateway', port: 3000, path: '/api/health' },
  { name: 'Service Blockchain', port: 3001, path: '/api/blockchain/health' },
  { name: 'Détection de fraude', port: 5000, path: '/health' }
];

function checkPort(port) {
  return new Promise((resolve) => {
    const client = net.createConnection({ port }, () => {
      client.end();
      resolve(true);
    });
    client.on('error', () => resolve(false));
    client.setTimeout(1000, () => {
      client.destroy();
      resolve(false);
    });
  });
}

function checkService(service) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: service.port,
      path: service.path,
      method: 'GET',
      timeout: 2000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({ status: 'OK', code: res.statusCode, data: data });
      });
    });

    req.on('error', (err) => {
      resolve({ status: 'ERROR', error: err.message });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ status: 'TIMEOUT', error: 'Request timeout' });
    });

    req.end();
  });
}

async function main() {
  for (const service of services) {
    console.log(`Vérification de ${service.name} (port ${service.port})...`);
    
    const portOpen = await checkPort(service.port);
    if (!portOpen) {
      console.log(`  ❌ Port ${service.port} fermé - Service non démarré\n`);
      continue;
    }

    console.log(`  ✅ Port ${service.port} ouvert`);
    
    const result = await checkService(service);
    if (result.status === 'OK') {
      console.log(`  ✅ Service répond (HTTP ${result.code})`);
      try {
        const json = JSON.parse(result.data);
        console.log(`  📊 État: ${JSON.stringify(json, null, 2).substring(0, 100)}...`);
      } catch (e) {
        console.log(`  📊 Réponse: ${result.data.substring(0, 100)}...`);
      }
    } else {
      console.log(`  ⚠️  Service ne répond pas: ${result.error || result.status}`);
    }
    console.log('');
  }

  console.log('='.repeat(60));
  console.log('Vérification terminée');
  console.log('='.repeat(60));
}

main().catch(console.error);

