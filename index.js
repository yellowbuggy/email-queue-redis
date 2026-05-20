// index.js
import { addEmailToQueue } from './producer.js';
import './worker.js'; // 워커를 실행시켜 대기 상태로 만듦

async function runTest() {
  console.log('테스트 이메일을 큐에 삽입합니다...');

  await addEmailToQueue(
    process.env.EMAIL_USER,
    '환영합니다! 가입이 완료되었습니다.',
    '<h1>가입 축하드립니다!</h1><p>저희 서비스를 이용해 주셔서 감사합니다.</p>'
  );

  await addEmailToQueue(
    process.env.EMAIL_USER,
    '[공지] 서비스 점검 안내',
    '<p>새벽 2시부터 4시까지 점검이 진행됩니다.</p>'
  );
}

// 2초 뒤 테스트 실행
setTimeout(runTest, 2000);