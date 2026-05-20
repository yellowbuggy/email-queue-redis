// producer.js
import { Queue } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

// Redis 연결 설정
const redisOptions = {
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
};

// 'email-queue'라는 이름의 큐 생성
const emailQueue = new Queue('email-queue', {
  connection: redisOptions,
  defaultJobOptions: {
    // 만약 실패하면 3번 재시도, 재시도 간격은 5초(5000ms) 복리(Exponential) 증가
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true, // 성공한 작업은 Redis 메모리 절약을 위해 자동 삭제
    removeOnFail: false,    // 실패한 작업은 모니터링을 위해 보존
  }
});

// 이메일 작업을 큐에 추가하는 함수
export async function addEmailToQueue(to, subject, html) {
  const job = await emailQueue.add('send-welcome-email', {
    to,
    subject,
    html,
  });
  
  console.log(`[Queue] 이메일 작업 등록 완료! Job ID: ${job.id}`);
  return job;
}