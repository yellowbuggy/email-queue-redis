// worker.js
import { Worker } from 'bullmq';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const redisOptions = {
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
};

// Nodemailer 이메일 전송 객체 설정
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '465'),
  secure: true, // 465 포트는 true, 587 포트는 false
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// 워커(Worker) 생성: 'email-queue'에서 작업을 꺼내옴
const emailWorker = new Worker('email-queue', async (job) => {
  const { to, subject, html } = job.data;
  console.log(`[Worker] Job ${job.id} 처리 시작 -> ${to}`);

  // 실제 이메일 발송 실행
  await transporter.sendMail({
    from: `"서비스 관리자" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });

  console.log(`[Worker] Job ${job.id} 이메일 발송 성공!`);
}, {
  connection: redisOptions,
  concurrency: 5, // 동시에 처리할 이메일 개수 (서버 사양과 메일 API 제한에 맞게 조절)
});

// 이벤트 리스너: 오류 모니터링
emailWorker.on('completed', (job) => {
  console.log(`[Success] Job ${job.id} 완료되어 큐에서 정리되었습니다.`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`[Fail] Job ${job?.id} 발송 실패! 사유: ${err.message}`);
  // 여기서 슬랙 알림을 보내거나 DB에 실패 로그를 남기면 좋습니다.
});

console.log('🚀 이메일 워커가 가동되었습니다. 대기 중...');