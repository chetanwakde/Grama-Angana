import { geminiService } from '../services/geminiService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const aiController = {
  chat: asyncHandler(async (req, res) => {
    const { message, history } = req.body;
    const response = await geminiService.chat(message, history);
    res.json({ success: true, response });
  }),

  parseBooking: asyncHandler(async (req, res) => {
    const { text } = req.body;
    const details = await geminiService.parseBooking(text);
    res.json({ success: true, details });
  }),
};
