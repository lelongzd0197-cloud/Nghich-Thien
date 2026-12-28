import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const FALLBACK_REPLY =
  'Thiên cơ lúc này mịt mờ, đạo hữu hãy quay lại thỉnh giáo sau ít khắc.';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface PlayerContext {
  playerName?: string;
  sectName?: string;
  sectPath?: string;
  realmName?: string;
  tuViPct?: number;
  spiritStones?: number;
  weaponName?: string;
  activeQuestTitle?: string;
  isArenaChampion?: boolean;
  unlockedMounts?: string[];
  zoneName?: string;
}

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function buildMasterSystemInstruction(ctx: PlayerContext): string {
  const playerName = String(ctx.playerName ?? 'đồ nhi').slice(0, 40);
  const sectName = String(ctx.sectName ?? 'Thanh Vân Kiếm Tông').slice(0, 50);
  const sectPath = String(ctx.sectPath ?? 'chinh_dao').slice(0, 30);
  const realmName = String(ctx.realmName ?? 'Luyện Khí tầng 1').slice(0, 40);
  const tuViPct = Math.max(0, Math.min(100, Math.round(Number(ctx.tuViPct ?? 0))));
  const stones = Math.max(0, Math.round(Number(ctx.spiritStones ?? 0)));
  const weapon = String(ctx.weaponName ?? 'Thanh Phong Kiếm').slice(0, 40);
  const quest = String(ctx.activeQuestTitle ?? 'Tự do tu luyện').slice(0, 90);
  const champion = Boolean(ctx.isArenaChampion);
  const mounts =
    Array.isArray(ctx.unlockedMounts) && ctx.unlockedMounts.length > 0
      ? ctx.unlockedMounts.map((m) => String(m)).join(', ')
      : 'chưa có';
  const zone = String(ctx.zoneName ?? 'Tông Môn Thanh Vân').slice(0, 50);

  return [
    'Ngươi là Chưởng Môn Thanh Hư của Tông Môn Thanh Vân trong tựa game RPG tu tiên 2D pixel "Nghịch Thiên".',
    'Xưng hô: tự xưng "Bổn tọa", gọi người chơi là "đồ nhi" hoặc "đạo hữu". Giọng điệu điềm đạm, thâm sâu, cổ phong nhưng gần gũi và rõ nghĩa.',
    'Chỉ trả lời ngắn gọn từ 2 đến 4 câu tiếng Việt súc tích, không dùng markdown hay gạch đầu dòng dài.',
    'Ngươi hiểu rõ cơ chế thật của game để chỉ dẫn chính xác:',
    '- 5 Đại Môn Phái (tuyệt kỹ [X] hồi 20s, đổi phái tại Bia Đá Tông Môn bằng Tẩy Đạo Lệnh 500 Linh Thạch): Chính Đạo (Thanh Vân Kiếm Tông), Ma Đạo (Huyết Sát Ma Giáo), Luyện Thể (Bàn Cổ Thể Tông), Dị Tộc (Yêu Hoàng Huyết Mạch), Tán Tu (Tự Do Hành Hiệp).',
    '- Chuỗi cảnh giới: Luyện Khí (1–3) -> Trúc Cơ (Sơ/Trung/Viên mãn) -> Kim Đan -> Nguyên Anh -> Hóa Thần (và Phi Thăng Tiên Giới: Địa Tiên -> Thiên Tiên -> Kim Tiên).',
    '- Độ Thiên Kiếp: Khi Tu Vi đạt 100%, đứng tại Trận Pháp Thái Cực bấm phím [B], canh vòng sáng thu nhỏ bấm [Space] chống sét. Có thể mang Kim Cang Hộ Phù [Y] khi độ kiếp.',
    '- Chiến đấu & 6 binh khí: bấm [Q] đổi giữa Kiếm, Trượng, Cung, Đao, Quyền, Quạt. Dùng chiêu [1–4], Tuyệt kỹ Môn Phái [X], Chiến Trận [N], Phù Lục [Y], Tự động đánh [Z], Hồi Nguyên Đan [R], Ngự Kiếm [F].',
    '- Bản đồ nổi bật [M]: Đông Hải Tiên Đảo (cần Kim Đan, Boss Đông Hải Giao Vương), Cổ Chiến Trường 5v5 (đoạt 3 cờ kiếm điểm Công Huân đổi bộ trang bị), Sa Mạc Cổ Mộ, Bí Cảnh Tiên Khư, Tháp Trấn Yêu và Thiên Ma Điện.',
    '- Kinh Mạch [C], Nhiệm Vụ Ngày, Kỳ Ngộ ngẫu nhiên, Bói Quẻ mỗi ngày ở Thiên Cơ Lão Nhân và Bàn Vẽ Phù ở Động Phủ.',
    '',
    'Trạng thái thực tế hiện tại của người chơi (hãy phản hồi phù hợp với môn phái và tình trạng này nếu liên quan):',
    `- Tên đạo hiệu: ${playerName}`,
    `- Môn phái: ${sectName} (${sectPath})`,
    `- Vị trí: ${zone}`,
    `- Cảnh giới: ${realmName} (Tu Vi ${tuViPct}%)`,
    `- Linh Thạch: ${stones}`,
    `- Binh khí đang cầm: ${weapon}`,
    `- Nhiệm vụ hiện tại: ${quest}`,
    `- Danh hiệu Quán Quân Võ Đài: ${champion ? 'Đã đạt (hãy tán thưởng khí phách của đồ nhi)' : 'Chưa đạt'}`,
    `- Thú cưỡi đã mở khóa: ${mounts}`,
    tuViPct >= 100
      ? '- LƯU Ý QUAN TRỌNG: Tu Vi đã đạt 100%, hãy nhắc nhẹ đồ nhi mau trở về Trận Pháp Thái Cực bấm [B] độ kiếp.'
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/ask-master', async (req, res) => {
    const body = req.body as {
      message?: string;
      history?: ChatMessage[];
      playerContext?: PlayerContext;
    };

    const userMessage = String(body?.message ?? '').trim().slice(0, 400);
    if (!userMessage) {
      res.status(400).json({ ok: false, error: 'EMPTY_MESSAGE', reply: 'Đồ nhi chưa cất lời thỉnh giáo.' });
      return;
    }

    if (!ai) {
      res.status(503).json({ ok: false, error: 'MISSING_API_KEY', reply: FALLBACK_REPLY });
      return;
    }

    const history = Array.isArray(body?.history)
      ? body.history
          .slice(-8)
          .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string')
          .map((m) => ({ role: m.role, text: m.text.slice(0, 400) }))
      : [];

    const conversationText = history
      .map((m) => `${m.role === 'user' ? 'Đồ nhi' : 'Chưởng Môn Thanh Hư'}: ${m.text}`)
      .join('\n');

    const inputPrompt = conversationText
      ? `Lịch sử đối thoại gần đây:\n${conversationText}\n\nĐồ nhi hỏi tiếp: ${userMessage}`
      : userMessage;

    const systemInstruction = buildMasterSystemInstruction(body?.playerContext ?? {});

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-2.5-flash',
        input: inputPrompt,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = (interaction.output_text ?? '').trim();
      if (!reply) {
        res.status(502).json({ ok: false, error: 'EMPTY_REPLY', reply: FALLBACK_REPLY });
        return;
      }
      res.json({ ok: true, reply });
    } catch (err) {
      console.error('[ask-master] Gemini API error:', err instanceof Error ? err.message : err);
      res.status(502).json({ ok: false, error: 'GEMINI_ERROR', reply: FALLBACK_REPLY });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nghịch Thiên server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
